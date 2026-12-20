from __future__ import annotations

import datetime as _datetime
import threading
from collections import deque
from typing import Any, Dict, List

_EVENTS: "deque[Dict[str, Any]]" = deque(maxlen=60)
_LOCK = threading.Lock()


def record(stage: str, message: object, data: Any = None) -> None:
    """Keep the last failures of each stage so /audit can show them live.

    ``data`` carries the structured details of a stage (which bridge and model
    a verification gate stopped, which kind of gate it was) beside the line
    the page shows.
    """
    event = {
        "at": _datetime.datetime.utcnow().isoformat(timespec="seconds"),
        "stage": str(stage)[:32],
        "message": str(message)[:400],
    }
    if data:
        event["data"] = data
    with _LOCK:
        _EVENTS.append(event)


def recent(limit: int = 12) -> List[Dict[str, Any]]:
    with _LOCK:
        return list(_EVENTS)[-max(1, limit):]


def clear() -> None:
    with _LOCK:
        _EVENTS.clear()
