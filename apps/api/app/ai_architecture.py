"""Load, validate and persist the machine-readable AI architecture reference."""

from __future__ import annotations

import copy
import json
import logging
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

from .ai_defaults import (
    DEFAULT_FEATURES,
    FEATURE_IDS,
    POLICIES,
    RELATIONSHIPS,
    WORKFLOWS,
    default_architecture,
)

log = logging.getLogger(__name__)


def default_path() -> Path:
    return Path(__file__).resolve().parent.parent / "data" / "ai-architecture.json"


def _text(value: Any) -> str:
    if value is None:
        return ""
    if isinstance(value, (str, int, float)):
        return str(value).strip()
    return ""


def _strings(value: Any, limit: int = 32) -> List[str]:
    if value is None:
        return []
    if isinstance(value, str):
        items = [part.strip() for part in value.replace(";", "\n").splitlines()]
    elif isinstance(value, (list, tuple)):
        items = []
        for item in value:
            if isinstance(item, dict):
                items.append(": ".join(str(v) for v in item.values() if str(v).strip()))
            elif item is not None:
                items.append(str(item).strip())
    else:
        items = [str(value).strip()]
    result: List[str] = []
    for item in items:
        line = item.lstrip("-*• ").strip()
        if line and line not in result:
            result.append(line)
        if len(result) >= limit:
            break
    return result


def _merge_list(base: List[Any], extra: Any) -> List[Any]:
    result = list(base)
    for item in _strings(extra):
        if item not in result:
            result.append(item)
    return result


def _normalise_feature(raw: Any, base: Dict[str, Any]) -> Dict[str, Any]:
    feature = copy.deepcopy(base)
    if not isinstance(raw, dict):
        return feature
    for key in ("title", "domain", "summary", "system_prompt", "workflow", "status"):
        value = _text(raw.get(key))
        if value:
            feature[key] = value
    for key in ("capabilities",):
        merged = _merge_list(feature.get(key, []), raw.get(key))
        if merged:
            feature[key] = merged
    keywords = _merge_list(feature.get("keywords") or feature.get("intents", []), raw.get("keywords") or raw.get("intents"))
    if keywords:
        feature["keywords"] = keywords
        feature["intents"] = keywords
    context_fields = _merge_list(feature.get("context_fields", []), raw.get("context_fields"))
    if context_fields:
        feature["context_fields"] = context_fields
    for key in ("data_sources", "connects_to", "routes"):
        value = raw.get(key)
        if isinstance(value, list) and value:
            feature[key] = [str(item) for item in value if str(item).strip()][:24]
    actions = raw.get("actions")
    if isinstance(actions, list):
        cleaned = []
        for item in actions:
            if isinstance(item, dict):
                action_id = _text(item.get("id")) or _text(item.get("label")).lower().replace(" ", "_")
                label = _text(item.get("label")) or action_id
                if action_id and label:
                    cleaned.append({"id": action_id, "label": label})
            elif isinstance(item, str) and item.strip():
                cleaned.append({"id": item.strip().lower().replace(" ", "_")[:48], "label": item.strip()})
        if cleaned:
            feature["actions"] = cleaned[:8]
    requirements = raw.get("requirements")
    if isinstance(requirements, dict):
        merged = copy.deepcopy(feature.get("requirements", {}))
        for key in ("backend", "frontend"):
            if key in requirements:
                merged[key] = _merge_list(merged.get(key, []), requirements.get(key))
        feature["requirements"] = merged
    if isinstance(raw.get("priority"), (int, float)):
        feature["priority"] = int(raw["priority"])
    if isinstance(raw.get("enabled"), bool):
        feature["enabled"] = raw["enabled"]
    if isinstance(raw.get("status"), str):
        feature["status"] = raw["status"]
    return feature


def _extra_feature(raw: Any) -> Optional[Dict[str, Any]]:
    if not isinstance(raw, dict):
        return None
    feature_id = _text(raw.get("id")).lower().replace(" ", "_").replace("-", "_")
    title = _text(raw.get("title"))
    prompt = _text(raw.get("system_prompt") or raw.get("prompt"))
    if not feature_id or feature_id in FEATURE_IDS or not title:
        return None
    if not prompt:
        return None
    keywords = _strings(raw.get("keywords") or raw.get("intents"))
    return {
        "id": feature_id[:64],
        "title": title[:120],
        "domain": _text(raw.get("domain")) or "Extensibility",
        "summary": _text(raw.get("summary"))[:400],
        "priority": int(raw.get("priority") or 50),
        "enabled": bool(raw.get("enabled", False)),
        "status": _text(raw.get("status")) or "planned",
        "capabilities": _strings(raw.get("capabilities")),
        "system_prompt": prompt[:4000],
        "intents": keywords,
        "keywords": keywords,
        "context_fields": _strings(raw.get("context_fields")),
        "data_sources": _strings(raw.get("data_sources")),
        "connects_to": _strings(raw.get("connects_to")),
        "routes": _strings(raw.get("routes")),
        "actions": raw.get("actions") if isinstance(raw.get("actions"), list) else [],
        "workflow": _text(raw.get("workflow")) or "request -> prompt -> answer",
        "requirements": raw.get("requirements") if isinstance(raw.get("requirements"), dict) else {"backend": [], "frontend": []},
    }


def normalize_architecture(raw: Any) -> Dict[str, Any]:
    """Merge a model-produced architecture with the canonical defaults.

    The result always contains the nine AIGAMERIA capabilities with usable
    prompts, intents, context fields and policies. Nothing on the model's
    output is thrown away when it is valid: its business model, strategy,
    relationships, workflows, gaps, roadmap and per-feature text win.
    """
    base = default_architecture()
    if not isinstance(raw, dict):
        return base

    now = datetime.now(timezone.utc).isoformat()
    for key in ("business_model", "ai_strategy"):
        value = raw.get(key)
        if isinstance(value, dict):
            base[key].update(value)
        elif isinstance(value, str) and value.strip():
            base[key]["summary"] = value.strip()

    generated_by = raw.get("generated_by") if isinstance(raw.get("generated_by"), dict) else {}
    base["generated_by"].update({k: v for k, v in generated_by.items() if isinstance(v, (str, int, float))})
    base["generated_at"] = _text(raw.get("generated_at")) or now
    base["source"] = _text(raw.get("source")) or "live-api-analysis"

    arch_raw = raw.get("architecture") if isinstance(raw.get("architecture"), dict) else {}
    arch = base["architecture"]
    for key in ("overview",):
        value = _text(arch_raw.get(key) or raw.get(key))
        if value:
            arch[key] = value
    if isinstance(arch_raw.get("central_core"), dict):
        core = arch_raw["central_core"]
        merged_core = copy.deepcopy(arch["central_core"])
        merged_core.update({k: v for k, v in core.items() if k in ("responsibilities", "endpoints") and isinstance(v, list)})
        arch["central_core"] = merged_core
    elif isinstance(arch_raw.get("central_core"), (list, str)):
        arch["central_core"]["responsibilities"] = _strings(arch_raw.get("central_core"))
    if isinstance(arch_raw.get("policies"), dict):
        for key, value in arch_raw["policies"].items():
            if key in arch["policies"]:
                merged = _merge_list(arch["policies"][key], value)
                if merged:
                    arch["policies"][key] = merged
            else:
                arch["policies"][key] = value
    for key in ("relationships", "workflows", "gaps", "roadmap"):
        value = arch_raw.get(key)
        if isinstance(value, list) and value:
            arch[key] = value
    if isinstance(arch_raw.get("requirements"), dict):
        for key in ("backend", "frontend"):
            if key in arch_raw["requirements"]:
                arch["requirements"][key] = _merge_list(arch["requirements"][key], arch_raw["requirements"][key])

    raw_features = arch_raw.get("features")
    if not isinstance(raw_features, list):
        raw_features = raw.get("features") if isinstance(raw.get("features"), list) else []
    by_id: Dict[str, Any] = {}
    extras: List[Dict[str, Any]] = []
    for item in raw_features:
        if not isinstance(item, dict):
            continue
        feature_id = _text(item.get("id")).lower().replace(" ", "_").replace("-", "_")
        if feature_id in FEATURE_IDS:
            by_id[feature_id] = item
        else:
            extra = _extra_feature(item)
            if extra:
                extras.append(extra)
    defaults_by_id = {feature["id"]: feature for feature in DEFAULT_FEATURES}
    features: List[Dict[str, Any]] = []
    for feature_id in FEATURE_IDS:
        features.append(_normalise_feature(by_id.get(feature_id), defaults_by_id[feature_id]))
    seen = {feature["id"] for feature in features}
    for extra in extras:
        if extra["id"] not in seen:
            features.append(extra)
            seen.add(extra["id"])
    for feature in features:
        if feature.get("id") in FEATURE_IDS:
            # The nine core capabilities ship enabled; an analysis cannot turn them off.
            feature["enabled"] = True
            feature["status"] = "live"
    arch["features"] = features

    implementation = raw.get("implementation") if isinstance(raw.get("implementation"), dict) else {}
    impl = base["implementation"]
    impl.update({k: v for k, v in implementation.items() if k in ("core_version", "notes") and isinstance(v, (str, int, float))})
    impl_features = impl.get("features") if isinstance(impl.get("features"), dict) else {}
    for feature in features:
        current = impl_features.get(feature["id"], {}) if isinstance(impl_features.get(feature["id"]), dict) else {}
        current["status"] = feature.get("status") or current.get("status") or "live"
        current["enabled"] = bool(feature.get("enabled", True))
        impl_features[feature["id"]] = current
    impl["features"] = impl_features
    base["implementation"] = impl

    if isinstance(raw.get("analysis_meta"), dict):
        base["analysis_meta"] = raw["analysis_meta"]
    elif isinstance(raw.get("analysis"), (dict, str)):
        base["analysis_meta"] = raw["analysis"] if isinstance(raw["analysis"], dict) else {"notes": raw["analysis"]}
    return base


class ArchitectureStore:
    """Reads and writes the architecture JSON, with an in-memory fallback."""

    def __init__(self, path: Optional[str] = None) -> None:
        configured = (path or "").strip()
        self.path = Path(configured).expanduser() if configured else default_path()
        self._document: Optional[Dict[str, Any]] = None
        self._loaded_at: float = 0.0

    @property
    def exists(self) -> bool:
        try:
            return self.path.is_file()
        except OSError:
            return False

    def load(self, *, create_if_missing: bool = True) -> Dict[str, Any]:
        if not self.exists:
            self._document = default_architecture()
            if create_if_missing:
                self.save(self._document)
            return copy.deepcopy(self._document)
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001 - a broken file must not stop the service
            log.warning("could not read architecture %s: %s", self.path, exc)
            self._document = default_architecture()
            return copy.deepcopy(self._document)
        document = normalize_architecture(raw)
        if document.get("source") == "live-api-analysis" and not document.get("generated_at"):
            document["generated_at"] = datetime.now(timezone.utc).isoformat()
        self._document = document
        return copy.deepcopy(document)

    def save(self, document: Dict[str, Any]) -> bool:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            payload = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
            with tempfile.NamedTemporaryFile(
                "w", encoding="utf-8", dir=str(self.path.parent), prefix=".ai-architecture-", suffix=".tmp", delete=False
            ) as handle:
                handle.write(payload)
                temp_name = handle.name
            os.replace(temp_name, self.path)
            return True
        except Exception as exc:  # noqa: BLE001 - read-only volume must not crash requests
            log.warning("could not save architecture %s: %s", self.path, exc)
            return False

    def replace(self, raw: Any, *, source: str = "live-api-analysis", generated_by: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        document = normalize_architecture(raw)
        document["source"] = source
        document["generated_at"] = datetime.now(timezone.utc).isoformat()
        if generated_by:
            document.setdefault("generated_by", {}).update(generated_by)
        self._document = document
        self.save(document)
        return copy.deepcopy(document)

    def document(self) -> Dict[str, Any]:
        if self._document is None:
            return self.load(create_if_missing=False)
        return copy.deepcopy(self._document)


def feature_map(document: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    features = (document.get("architecture") or {}).get("features") or []
    return {str(feature.get("id")): feature for feature in features if isinstance(feature, dict)}
