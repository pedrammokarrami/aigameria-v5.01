from __future__ import annotations

import asyncio
import logging
import time
import uuid
from contextlib import asynccontextmanager
from types import SimpleNamespace
from typing import Any, Dict, List

import httpx
from fastapi import Body, FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse

from . import __version__
from .adk_agent import GamingAgent
from .audit import audit_codebase
from .audit_page import AUDIT_HTML
from .cache import ResponseCache
from .config import get_settings
from .deep_search import DeepSearch
from .diagnostics import recent as recent_diagnostics
from .pipeline import AigameriaPipeline
from .router import BridgeRouter
from .schemas import (
    AskRequest,
    AskResponse,
    SayRequest,
    SpeechRequest,
    TranslateRequest,
    TranslateResponse,
    TranslateStringsRequest,
    TranslateStringsResponse,
)
from .singleflight import SingleFlight
from .specialists import catalog as specialist_catalog, specialist
from .speech import speech_plan
from .translator import detect_language, translate_line, translate_strings
from .hear import hear, warm
from .say import say

log = logging.getLogger(__name__)

SERVICE_STARTED_AT = time.time()


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logging.basicConfig(
        level=getattr(logging, settings.log_level.upper(), logging.INFO),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    client = httpx.AsyncClient(
        timeout=httpx.Timeout(settings.upstream_timeout, connect=10.0),
        limits=httpx.Limits(max_connections=60, max_keepalive_connections=15),
        follow_redirects=True,
        headers={"Accept-Language": "en-US,en;q=0.9"},
    )
    cache = ResponseCache(settings)
    await cache.connect()

    router = BridgeRouter(settings, client)
    search = DeepSearch(settings, client)
    agent = GamingAgent(settings, router)
    pipeline = AigameriaPipeline(
        settings=settings,
        router=router,
        search=search,
        agent=agent,
        cache=cache,
        singleflight=SingleFlight(),
    )

    app.state.settings = settings
    app.state.services = SimpleNamespace(
        settings=settings,
        client=client,
        cache=cache,
        router=router,
        search=search,
        agent=agent,
        pipeline=pipeline,
    )
    log.info(
        "%s %s listening on %s:%s (bridges=%s, redis=%s)",
        settings.service_name,
        __version__,
        settings.host,
        settings.port,
        [bridge.name for bridge in router.bridges],
        "up" if cache.redis_ok else "memory-only",
    )

    # The hearing model is loaded in the background from the moment the service
    # starts, so the first recording is not the one paying for a cold model.
    hearing = asyncio.create_task(warm())

    try:
        yield
    finally:
        hearing.cancel()
        await cache.close()
        await client.aclose()
        log.info("aigameria backend shut down cleanly")


app = FastAPI(
    title="Aigameria ADK Backend",
    version=__version__,
    description=(
        "Keyless gaming coach and walkthrough microservice: internal DeepSearch, "
        "Google ADK gaming agent, multi-tier cache and router bridge pool."
    ),
    lifespan=lifespan,
)

_settings_for_cors = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=_settings_for_cors.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def _services() -> SimpleNamespace:
    return app.state.services


@app.get("/")
async def root() -> Dict[str, Any]:
    services = _services()
    return {
        "service": services.settings.service_name,
        "version": __version__,
        "docs": "/docs",
        "ask": "/api/v1/ask",
        "translate": "/api/v1/translate",
        "translate_strings": "/api/v1/translate/strings",
        "specialists": "/api/v1/specialists",
        "say": "/api/v1/say",
        "health": "/health",
        "note": "Keyless gaming coach backend; every AI section uses its own specialist training through the Petros API bridge, no API keys required.",
    }


@app.get("/api/v1/specialists")
async def specialists() -> Dict[str, Any]:
    """Every AI section of the site and the exact training it runs with."""
    return {"ok": True, "specialists": specialist_catalog()}


@app.get("/health")
async def health() -> Dict[str, Any]:
    services = _services()
    redis_ok = await services.cache.ping()
    return {
        "status": "ok",
        "service": services.settings.service_name,
        "version": __version__,
        "uptime_s": int(time.time() - SERVICE_STARTED_AT),
        "redis": "ok" if redis_ok else "unavailable",
        "adk_enabled": services.settings.adk_enabled,
        "ai": {
            "primary_bridge": "petros-api",
            "petros_enabled": services.settings.petros_enabled,
            "petros_base": services.settings.petros_base,
            "petros_model": services.settings.petros_model,
            "specialists": len(specialist_catalog()),
        },
        "bridges": services.router.health(),
        "inflight": services.pipeline.singleflight.inflight_count,
        "diagnostics": recent_diagnostics(5),
    }


@app.get("/api/v1/diagnostics")
async def diagnostics() -> Dict[str, Any]:
    """Recent stage failures (translation, search, fetch) for live debugging."""
    return {"events": recent_diagnostics(20)}


@app.post("/api/v1/speak")
async def speak(req: SpeechRequest) -> Dict[str, Any]:
    """How the coach says one text aloud: its game's own voice, tone and words."""
    return speech_plan(
        {"summary": req.text, "steps": []},
        question=req.question or req.text,
        game=req.game or "",
        language=req.language,
    )


@app.post("/api/v1/voice")
async def voice(request: Request) -> Dict[str, Any]:
    """The words of a recording: the browser sends the audio, the coach hears it.

    `lang` is optional; without it (or with `auto`) the language is heard from
    the speech itself, so one route answers every language.
    """
    body = await request.body()
    if not body:
        raise HTTPException(status_code=400, detail="Send the recording as the body.")
    language = request.query_params.get("lang") or None
    result = await hear(body, language=language)
    if not result["ok"]:
        raise HTTPException(
            status_code=422,
            detail=result["reason"] or "Nothing was said in that recording.",
        )
    return {"ok": True, "text": result["text"], "language": result["language"]}


@app.post("/api/v1/say")
async def say_audio(req: SayRequest) -> Response:
    """The coach's voice: audio/mpeg, in the voice and the pace of the game itself."""
    result = await say(
        req.text,
        language=req.language or "fa",
        genre=req.genre or None,
        voice=req.voice,
        game=req.game or "",
    )
    if not result["ok"]:
        raise HTTPException(status_code=503, detail=result["reason"])
    return Response(
        content=result["audio"],
        media_type=result.get("mime") or "audio/mpeg",
        headers={
            "x-aigameria-genre": result.get("genre") or "",
            "x-aigameria-game": result.get("game") or "",
            "x-aigameria-style": result.get("style") or "",
            "x-aigameria-voice": result["voice"],
            "x-aigameria-rate": result["rate"],
            "x-aigameria-pitch": result["pitch"],
            "cache-control": "no-store",
        },
    )


@app.post("/api/v1/translate", response_model=TranslateResponse)
async def translate(req: TranslateRequest) -> TranslateResponse:
    """One Game Sub line translated into the target language, with its engine.

    The source is what the OCR engine read (or what the line itself detects as),
    never assumed to be English; the section names which specialist training the
    line is translated with (Game Sub, hub search cards or the account panel),
    and the Petros API bridge answers first. No public translation site is called
    by the page.
    """
    services = _services()
    source = (req.source or detect_language(req.text) or "en").strip().lower()[:12]
    target = req.target.strip().lower()[:12]
    section = specialist(req.section).id
    try:
        result = await asyncio.wait_for(
            translate_line(req.text, target, services.router, source=source, section=section),
            timeout=services.settings.request_timeout,
        )
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail="The line took too long to translate; try again.",
        ) from exc
    if not result.get("ok"):
        raise HTTPException(
            status_code=502,
            detail="The Aigameria backend could not translate that line.",
        )
    return TranslateResponse(
        ok=True,
        text=str(result["text"]),
        engine=str(result["engine"]),
        source=source,
        target=target,
    )


@app.post("/api/v1/translate/strings", response_model=TranslateStringsResponse)
async def translate_interface(req: TranslateStringsRequest) -> TranslateStringsResponse:
    """The application's own words in the interface language chosen at step 1.

    Game Sub offers every language at its first question; a language whose
    interface words are not written in the page is translated here from the
    English table and kept on the device. A failure is said plainly, and the
    ready screen states the interface stays in English.
    """
    services = _services()
    target = req.target.strip().lower()[:12]
    section = specialist(req.section, "game_sub_interface").id
    try:
        translations = await asyncio.wait_for(
            translate_strings(req.strings, target, services.router, section=section),
            timeout=max(services.settings.request_timeout, 120.0),
        )
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail="The interface words took too long to translate; try again.",
        ) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(
            status_code=502,
            detail="The Aigameria backend could not translate the interface words.",
        ) from exc
    if len(translations) != len(req.strings):
        raise HTTPException(
            status_code=502,
            detail="The Aigameria backend returned a different number of words.",
        )
    return TranslateStringsResponse(
        ok=True,
        translations=translations,
        target=target,
    )


@app.post("/api/v1/ask", response_model=AskResponse)
async def ask(req: AskRequest) -> AskResponse:
    services = _services()
    try:
        return await asyncio.wait_for(
            services.pipeline.ask(req),
            timeout=services.settings.request_timeout,
        )
    except asyncio.TimeoutError as exc:
        raise HTTPException(
            status_code=504,
            detail="The answer took too long; ask again with a shorter question.",
        ) from exc
    except Exception as exc:  # noqa: BLE001
        log.exception("ask failed")
        raise HTTPException(status_code=502, detail=f"upstream error: {exc}") from exc


def _clean_messages(raw: Any) -> List[Dict[str, str]]:
    messages: List[Dict[str, str]] = []
    if not isinstance(raw, list):
        return messages
    for item in raw:
        if not isinstance(item, dict):
            continue
        role = str(item.get("role") or "user").lower()
        if role not in {"system", "user", "assistant"}:
            role = "user"
        content = item.get("content")
        if isinstance(content, list):
            content = "".join(
                str(part.get("text", ""))
                for part in content
                if isinstance(part, dict)
            )
        text = str(content or "").strip()
        if not text:
            continue
        messages.append({"role": role, "content": text})
    return messages


@app.post("/v1/chat/completions")
async def chat_completions(payload: Dict[str, Any] = Body(...)) -> Dict[str, Any]:
    """Local OpenAI-compatible endpoint used by the ADK LiteLlm model layer."""
    services = _services()
    messages = _clean_messages(payload.get("messages"))
    if not messages:
        raise HTTPException(status_code=400, detail="messages is required")
    try:
        text = await services.router.chat(
            messages,
            temperature=float(payload.get("temperature") or 0.4),
            max_tokens=int(payload.get("max_tokens") or 2000),
        )
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    prompt_chars = sum(len(message["content"]) for message in messages)
    return {
        "id": f"chatcmpl-aigameria-{uuid.uuid4().hex[:16]}",
        "object": "chat.completion",
        "created": int(time.time()),
        "model": str(payload.get("model") or "aigameria-router"),
        "choices": [
            {
                "index": 0,
                "message": {"role": "assistant", "content": text},
                "finish_reason": "stop",
            }
        ],
        "usage": {
            "prompt_tokens": max(1, prompt_chars // 4),
            "completion_tokens": max(1, len(text) // 4),
            "total_tokens": max(1, (prompt_chars + len(text)) // 4),
        },
    }


@app.get("/api/v1/audit/code")
async def audit_code() -> Dict[str, Any]:
    """Prove there is no paid key/SDK in the codebase or example config."""
    return audit_codebase()


@app.get("/audit", response_class=HTMLResponse)
async def audit_page() -> str:
    """Browser-run strict 6-criteria audit (results table in the page)."""
    return AUDIT_HTML


@app.get("/v1/models")
async def models() -> Dict[str, Any]:
    return {
        "object": "list",
        "data": [
            {"id": "aigameria-router", "object": "model", "owned_by": "aigameria"},
            {"id": "aigameria-gaming-coach", "object": "model", "owned_by": "aigameria"},
        ],
    }


if __name__ == "__main__":  # pragma: no cover
    import uvicorn

    _settings = get_settings()
    uvicorn.run(
        "app.main:app",
        host=_settings.host,
        port=_settings.port,
        log_level=_settings.log_level.lower(),
    )
