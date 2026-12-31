from __future__ import annotations

import logging
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from .config import Settings
from .router import BridgeRouter
from .specialists import prompt_for
from .utils import extract_json

log = logging.getLogger(__name__)

SYSTEM_INSTRUCTION = prompt_for("coach")
PHOTO_PROMPT_TEMPLATE = prompt_for("coach_photo")
JSON_REPAIR_INSTRUCTION = prompt_for("json_repair")


def today_utc() -> str:
    """Today's date as the coach reads it, so it can judge how fresh a guide is."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


# The prompt the coach answers from: the question, the day it is answered, the
# live context pages and the numbered source list it must cite from.
PROMPT_TEMPLATE = """TODAY'S DATE (UTC): {today}

GAME (from the room or the question): {game}
TOPIC: {topic}
USER QUESTION: {question}

RESEARCH CONTEXT (live web sources collected by the internal DeepSearch engine):
{context}

SOURCE LIST:
{sources}

Return ONLY a JSON object with this exact shape:
{{"game": "string", "topic": "string", "summary": "string",
  "steps": ["step 1", "step 2", "..."],
  "loadout_or_settings": ["exact setting or loadout value"],
  "pro_tips": ["tip"],
  "used_sources": [1, 3]}}

Rules:
- Write in English, even if the question was translated from another language.
- Use the research context for every concrete number, setting, weapon, item and
  step. Name the exact weapons, agents, buttons and settings the sources name.
- Order the steps as 3 to 8 concrete actions the player can do now. Never write a
  step that only tells the player to visit a website, read patch notes or check a
  tracker; if the context itself lacks the answer, say clearly in "summary" what
  is missing and still give the useful steps the context does have.
- Prefer the newest information: compare the dates the context shows with TODAY'S
  DATE. Do not call an old page "the latest" when the context shows a newer one.
- "used_sources" holds the numbers from SOURCE LIST you actually relied on, and
  none that is about another game, a shop, a coupon or a health site.
- If the context lacks a needed detail, describe the gap inside "summary" instead
  of guessing it.
"""


def photo_answer_unreadable(parsed: Dict[str, Any]) -> bool:
    """Whether a photo answer admits the model never saw the picture.

    A gateway that drops the image still lets the model answer, and it says so
    in words ("the user cannot see the photo mentioned", "upload the image").
    That answer is worse than none: it names no game and asks for what the
    player already sent, so the photo pass treats it as a failure.
    """
    if not isinstance(parsed, dict):
        return True
    text = " ".join(
        [
            str(parsed.get("summary") or ""),
            " ".join(str(item) for item in (parsed.get("steps") or [])),
            " ".join(str(item) for item in (parsed.get("pro_tips") or [])),
        ]
    ).lower()
    if not text.strip():
        return True
    patterns = (
        "cannot see the photo",
        "can't see the photo",
        "cannot see the image",
        "can't see the image",
        "cannot see any photo",
        "can't see any photo",
        "not see the photo",
        "not see the image",
        "no photo was",
        "no image was",
        "no image provided",
        "no photo provided",
        "photo mentioned",
        "image mentioned",
        "upload the image",
        "upload the photo",
        "upload your screenshot",
        "photo is not attached",
        "image is not attached",
        "photo was not attached",
        "image was not attached",
        "unable to view the image",
        "unable to see the image",
        "unable to see the photo",
    )
    return any(pattern in text for pattern in patterns)


class GamingAgent:
    """Internal Aigameria gaming specialist built on Google ADK.

    The agent is wired to the internal DeepSearch tool and to a keyless router
    model layer. If ADK is unavailable at runtime, the same persona is executed
    through the router directly so answers keep flowing.
    """

    def __init__(self, settings: Settings, router: BridgeRouter) -> None:
        self.settings = settings
        self.router = router
        self._agent: Optional[Any] = None
        self._runner: Optional[Any] = None
        self._session_service: Optional[Any] = None
        self._session_id: Optional[str] = None
        self._adk_failed = False

    # -- ADK wiring ---------------------------------------------------
    def _ensure_runner(self) -> Optional[Any]:
        if self._adk_failed:
            return None
        if self._runner is not None:
            return self._runner
        try:
            from google.adk.agents import LlmAgent
            from google.adk.models.lite_llm import LiteLlm
            from google.adk.runners import Runner
            from google.adk.sessions import InMemorySessionService
            from google.adk.tools import FunctionTool

            base = (
                self.settings.adk_model_base.strip()
                or f"http://127.0.0.1:{self.settings.port}/v1"
            )
            lite_model = LiteLlm(
                model=self.settings.adk_model,
                api_base=base,
                api_key="aigameria-local",
                temperature=0.35,
                max_tokens=2400,
            )
            agent = LlmAgent(
                name="aigameria_gaming_coach",
                model=lite_model,
                instruction=SYSTEM_INSTRUCTION,
                tools=[FunctionTool(follow_up_search)],
            )
            session_service = InMemorySessionService()
            runner = Runner(
                agent=agent,
                app_name=self.settings.adk_app_name,
                session_service=session_service,
            )
            self._agent = agent
            self._session_service = session_service
            self._runner = runner
            log.info("ADK gaming agent ready (model=%s)", self.settings.adk_model)
            return runner
        except Exception as exc:  # noqa: BLE001 - degrade gracefully
            self._adk_failed = True
            self._runner = None
            log.warning("ADK unavailable (%s); using the direct pipeline", exc)
            return None

    async def _ensure_session_id(self) -> Optional[str]:
        if self._session_service is None:
            return None
        if self._session_id:
            return self._session_id
        try:
            session = await self._session_service.create_session(
                app_name=self.settings.adk_app_name,
                user_id=self.settings.adk_user_id,
            )
            self._session_id = getattr(session, "id", None)
        except Exception as exc:  # noqa: BLE001
            log.warning("could not create ADK session: %s", exc)
            self._session_id = None
        return self._session_id

    async def _run_adk(self, prompt: str) -> str:
        runner = self._ensure_runner()
        if runner is None:
            raise RuntimeError("ADK is not available")
        session_id = await self._ensure_session_id()
        if not session_id:
            raise RuntimeError("ADK session is not available")

        from google.genai import types as genai_types

        message = genai_types.Content(
            role="user",
            parts=[genai_types.Part(text=prompt)],
        )
        final_texts: List[str] = []
        last_text = ""
        async for event in runner.run_async(
            user_id=self.settings.adk_user_id,
            session_id=session_id,
            new_message=message,
        ):
            error_code = getattr(event, "error_code", None)
            if error_code:
                raise RuntimeError(
                    f"ADK event error {error_code}: {getattr(event, 'error_message', '')}"
                )
            content = getattr(event, "content", None)
            if content is None:
                continue
            text = "".join(
                part.text
                for part in (getattr(content, "parts", None) or [])
                if getattr(part, "text", None)
            )
            if not text.strip():
                continue
            last_text = text
            is_final = getattr(event, "is_final_response", None)
            if callable(is_final) and is_final():
                final_texts.append(text)
        return (final_texts[-1] if final_texts else last_text).strip()

    # -- answer generation --------------------------------------------
    async def reason(
        self,
        *,
        game: str,
        topic: str,
        question: str,
        context: str,
        sources: List[dict],
        history: str = "",
        instructions: str = "",
    ) -> Optional[Dict[str, Any]]:
        """Return the structured English answer bundle, or None on failure."""
        today = today_utc()
        prompt = PROMPT_TEMPLATE.format(
            today=today,
            game=game or "unknown",
            topic=topic or "general guide",
            question=question,
            context=context[: self.settings.max_context_chars] or "(no research context)",
            sources="\n".join(
                f"[{index}] {item.get('title', '')}: {item.get('url', '')}"
                for index, item in enumerate((sources or [])[:8], start=1)
            )
            or "(none)",
        )
        if instructions:
            prompt += f"\n\nHOW TO ANSWER THIS PLAYER:\n{instructions}\n"
        if history:
            prompt += f"\n\nEARLIER IN THIS CONVERSATION:\n{history}\n"
        system = f"{SYSTEM_INSTRUCTION}\n\nToday's date (UTC): {today}."

        raw = ""
        if self.settings.adk_enabled:
            try:
                raw = await self._run_adk(prompt)
            except Exception as exc:  # noqa: BLE001
                log.warning("ADK agent failed (%s); falling back to the router", exc)
                raw = ""

        if not raw:
            try:
                raw = await self.router.chat(
                    [
                        {"role": "system", "content": system + " Output valid JSON only."},
                        {"role": "user", "content": prompt},
                    ],
                    temperature=0.35,
                    max_tokens=2400,
                    timeout=self.settings.upstream_timeout,
                )
            except Exception as exc:  # noqa: BLE001
                log.warning("router completion failed: %s", exc)
                return None

        parsed = extract_json(raw)
        if not isinstance(parsed, dict):
            parsed = await self._repair_json(raw)
        if not isinstance(parsed, dict):
            log.warning("agent did not return usable JSON")
            return None
        return parsed

    async def reason_photo(self, *, question: str, image: str) -> Optional[Dict[str, Any]]:
        """Answer from the photo itself: the model is given the photo the player
        sent and the question about it, and answers what the photo shows.

        A vision model that answers without seeing the picture ("the user
        cannot see the photo") is skipped and the next one is asked inside the
        same budget.
        """
        return await self.reason_media(
            question=question,
            items=[{"label": "the screen the player photographed", "data_url": image}],
        )

    async def reason_media(
        self,
        *,
        question: str,
        items: List[Dict[str, str]],
        game: str = "",
        instructions: str = "",
        history: str = "",
        research: str = "",
        platform: str = "",
    ) -> Optional[Dict[str, Any]]:
        """Answer from every picture that arrived, in the order it was shown.

        Each item carries its own label ("photo 2", "video frame of clip.mp4 at
        12.50s"). The labels are written into the message before their picture,
        so a vision model can tie an event to a second or to a photo the player
        named, and so a clip is read as a timeline rather than one still.
        """
        today = today_utc()
        urls = [str(item.get("data_url") or "") for item in items if item.get("data_url")]
        if not urls:
            return None
        prompt_text = PHOTO_PROMPT_TEMPLATE.format(question=question)
        blocks = [prompt_text]
        if game:
            blocks.append(f"The game the player named: {game}")
        if platform:
            blocks.append(f"The console the player is on: {platform}")
        if instructions:
            blocks.append(f"HOW TO ANSWER THIS PLAYER:\n{instructions}")
        if research:
            blocks.append(
                "LIVE WEB RESEARCH collected for the game shown (use it for current "
                "settings, builds or patch facts; never let it override what the "
                f"pictures show):\n{research[: self.settings.max_context_chars]}"
            )
        if history:
            blocks.append(f"EARLIER IN THIS CONVERSATION:\n{history}")
        blocks.append(f"Today's date (UTC): {today}. Output valid JSON only.")
        system = "\n\n".join(blocks)

        content: List[Dict[str, Any]] = [
            {
                "type": "text",
                "text": (
                    f"Read the {len(urls)} attached picture(s) of my screen, in the order they "
                    "are given, and answer from what they show."
                ),
            }
        ]
        for index, item in enumerate(items, start=1):
            if not item.get("data_url"):
                continue
            content.append({"type": "text", "text": f"Picture {index}: {item.get('label') or 'screen'}"})
            content.append({"type": "image_url", "image_url": {"url": str(item["data_url"])}})
        messages = [
            {"role": "system", "content": system},
            {"role": "user", "content": content},
        ]
        return await self._vision_pass(messages)

    async def _vision_pass(self, messages: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Ask vision models in turn until one answers from the picture itself."""
        skipped: set = set()
        start = time.monotonic()
        total = max(self.settings.upstream_timeout, 42.0)
        last_error = ""
        attempts = 0
        while attempts < 5:
            attempts += 1
            left = total - (time.monotonic() - start)
            if left < 5.0:
                break
            try:
                raw = await self.router.chat(
                    messages,
                    temperature=0.35,
                    max_tokens=2000,
                    timeout=left,
                    skip_models=skipped,
                )
            except Exception as exc:  # noqa: BLE001
                signature = str(exc)[:300]
                log.warning("the photo pass failed: %s", exc)
                from .diagnostics import record

                record("photo.failed", signature)
                # The models that just failed are paused now, so another call
                # asks the next ones in the ranked list.
                if signature == last_error:
                    return None
                last_error = signature
                continue
            used = getattr(self.router, "last_used", None)
            if used and len(used) >= 2:
                skipped.add(used[1])
            parsed = extract_json(raw)
            if not isinstance(parsed, dict):
                parsed = await self._repair_json(raw)
            if isinstance(parsed, dict) and not photo_answer_unreadable(parsed):
                return parsed
            from .diagnostics import record

            record(
                "photo.unreadable",
                f"{used[1] if used and len(used) >= 2 else '?'}: "
                f"{str((parsed or {}).get('summary') or raw)[:140]}",
            )
            if not used:
                break
        return None

    async def _repair_json(self, raw: str) -> Optional[Dict[str, Any]]:
        try:
            repaired = await self.router.chat(
                [
                    {
                        "role": "system",
                        "content": JSON_REPAIR_INSTRUCTION,
                    },
                    {"role": "user", "content": raw[:6000]},
                ],
                temperature=0.0,
                max_tokens=2000,
                timeout=12.0,
            )
        except Exception as exc:  # noqa: BLE001
            log.warning("JSON repair failed: %s", exc)
            return None
        parsed = extract_json(repaired)
        return parsed if isinstance(parsed, dict) else None


def follow_up_search(query: str) -> dict:
    """Search the web for up-to-date video game guides, builds, settings and patch notes.

    Args:
        query: A precise English search query, e.g. "Elden Ring Malenia boss guide".

    Returns:
        A dict with a "results" list of {title, url, snippet}.
    """
    from .deep_search import quick_search_sync

    try:
        return {"results": quick_search_sync(query, max_results=6)}
    except Exception as exc:  # noqa: BLE001
        log.warning("follow-up search failed: %s", exc)
        return {"results": [], "error": str(exc)}
