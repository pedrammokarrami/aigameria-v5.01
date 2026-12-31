"""The files a player sends with a question: photos and the frames of a video.

Every file is checked on its own, and a file that could not be read is reported
as such. That report is the whole point: when a photo is quietly dropped, the
coach answers a question that still mentions "the attached photo" without ever
seeing it, and the player is sent to a search result instead of an answer. The
coach is therefore given both what really arrived and what went wrong, so it can
say honestly that the screen did not arrive and ask for it again.

The wire format is one object per file:

    {"kind": "image", "name": "screen.jpg", "data_url": "data:image/jpeg;base64,…"}
    {"kind": "video", "name": "clip.mp4", "status": "failed", "error": "…"}
    {"kind": "frame", "name": "clip.mp4", "timestamp": 12.5,
     "data_url": "data:image/jpeg;base64,…"}

A video is sent as its frames, each carrying the second it was taken from, plus
one entry that carries the clip's own facts (duration, size) and its failure
when the browser could not read it.
"""
from __future__ import annotations

import base64
import hashlib
import re
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional, Tuple

from .schemas import AskRequest, Attachment, MediaReport

# How many screens one question may carry. Four is what a player needs to show a
# map, an inventory and two screens in a row; more only slows the vision pass.
MAX_IMAGES = 4
# A clip is sampled into at most this many frames; the browser sends fewer when
# the clip is short, and never more than its own budget.
MAX_FRAMES = 24
# One decoded image: a 1280px screenshot is a few hundred kilobytes.
MAX_ITEM_BYTES = 5_000_000
MIN_ITEM_BYTES = 200
# A data URL of the shapes the browser makes.
DATA_URL_RE = re.compile(r"^data:([a-zA-Z0-9.+/-]+)?(?:;[^,;]+)*;base64,", re.IGNORECASE)

READABLE_MIMES = {
    "image/jpeg": "image/jpeg",
    "image/jpg": "image/jpeg",
    "image/png": "image/png",
    "image/webp": "image/webp",
}
# Formats a browser can show but a vision model cannot take as they are.
UNREADABLE_MIMES = {
    "image/heic": "HEIC",
    "image/heif": "HEIC",
    "image/gif": "GIF",
    "image/bmp": "BMP",
    "image/tiff": "TIFF",
}


@dataclass
class MediaItem:
    """One picture the vision pass will actually see."""

    kind: str  # image | frame
    data_url: str
    label: str
    timestamp: Optional[float] = None
    name: str = ""
    width: int = 0
    height: int = 0


@dataclass
class MediaBundle:
    """What arrived with the question, what the coach can see, what went wrong."""

    items: List[MediaItem] = field(default_factory=list)
    errors: List[str] = field(default_factory=list)
    received: int = 0
    # How many picture entries came (a photo, a frame or a clip), read or not.
    pictures: int = 0
    images: int = 0
    frames: int = 0
    videos: int = 0
    failed: int = 0

    @property
    def requested(self) -> bool:
        """Whether a screen was sent at all, read or not."""
        return self.pictures > 0

    @property
    def has_video(self) -> bool:
        return self.frames > 0 or self.videos > 0

    def report(self, analyzed: bool = False) -> MediaReport:
        return MediaReport(
            received=self.received,
            images=self.images,
            frames=self.frames,
            videos=self.videos,
            failed=self.failed,
            analyzed=analyzed,
            errors=self.errors[:6],
        )

    def digest_parts(self) -> List[str]:
        """The parts a cache key is built from, so another screen is another key.

        The picture itself and the second it was taken from, never the file's
        name: renaming the same screenshot cannot change the answer.
        """
        parts: List[str] = []
        for item in self.items:
            stamp = f"{item.timestamp or 0:.2f}"
            digest = hashlib.sha256(item.data_url.encode("utf-8")).hexdigest()[:24]
            parts.append(f"{item.kind}:{stamp}:{digest}")
        return parts


def _sniff_image(data: bytes) -> str:
    """The image format as the bytes themselves say, not as the header claims."""
    if data[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    if data[4:8] == b"ftyp":
        brand = data[8:12].lower()
        if brand in (b"heic", b"heix", b"hevc", b"hevx", b"mif1", b"msf1"):
            return "image/heic"
    if data[:2] == b"BM":
        return "image/bmp"
    return ""


def _decode_data_url(value: str) -> Tuple[str, bytes]:
    text = str(value or "").strip()
    match = DATA_URL_RE.match(text)
    if not match:
        return "", b""
    header = match.group(1) or ""
    payload = text[match.end() :]
    try:
        raw = base64.b64decode(payload, validate=False)
    except Exception:  # noqa: BLE001 - bad base64 is a report, not a crash
        return header.lower(), b""
    return header.lower(), raw


def _check_image(data_url: str, declared: str = "") -> Tuple[str, str, bytes]:
    """(reason, mime, bytes) of one picture; reason is empty when it is usable."""
    header, raw = _decode_data_url(data_url)
    if not raw:
        return "the photo arrived empty", "", b""
    if len(raw) > MAX_ITEM_BYTES:
        return f"the photo is too large ({len(raw) // 1024} KB)", "", b""
    if len(raw) < MIN_ITEM_BYTES:
        return "the photo arrival was cut short", "", b""
    sniffed = _sniff_image(raw)
    mime = READABLE_MIMES.get(sniffed) or ""
    if not mime:
        if sniffed in UNREADABLE_MIMES or header in UNREADABLE_MIMES or declared in UNREADABLE_MIMES:
            label = UNREADABLE_MIMES.get(sniffed) or UNREADABLE_MIMES.get(header) or UNREADABLE_MIMES.get(declared) or "this"
            return f"a {label} picture could not be converted to a readable image", "", raw
        if not sniffed:
            return "what arrived is not an image file", "", raw
        return f"a {sniffed} picture is not supported", "", raw
    return "", mime, raw


def _label_for(index: int, name: str, kind: str, timestamp: Optional[float]) -> str:
    shown = (name or "").strip()[:60]
    if kind == "frame" and timestamp is not None:
        return f"video frame of {shown or 'the clip'} at {timestamp:.2f}s"
    base = f"photo {index}" if kind == "image" else f"picture {index}"
    return f"{base} ({shown})" if shown else base


def collect(req: AskRequest) -> MediaBundle:
    """Read every file that came with the question and say what is usable."""
    bundle = MediaBundle()
    attachments: List[Attachment] = list(getattr(req, "attachments", None) or [])
    video_names: Dict[str, float] = {}

    # The older single-photo field is still accepted: a page that has not been
    # updated keeps working, and it goes through the same checks as the rest.
    legacy = str(getattr(req, "image", None) or "").strip()
    if legacy:
        attachments.insert(0, Attachment(kind="image", name="photo", data_url=legacy))

    images: List[MediaItem] = []
    frames: List[MediaItem] = []
    frame_entries = 0

    for attachment in attachments:
        kind = (attachment.kind or "file").strip().lower()
        name = (attachment.name or "").strip()[:200]
        status = (attachment.status or "ready").strip().lower()
        bundle.received += 1
        if kind in ("image", "frame", "video"):
            bundle.pictures += 1

        if status == "failed":
            bundle.failed += 1
            reason = (attachment.error or "the file could not be read on the device").strip()[:200]
            bundle.errors.append(f"{name or kind}: {reason}")
            if kind == "video":
                bundle.videos += 1
            continue

        if kind == "image":
            reason, _mime, _raw = _check_image(attachment.data_url or "", (attachment.mime or "").lower())
            if reason:
                bundle.failed += 1
                bundle.errors.append(f"{name or 'photo'}: {reason}")
                continue
            if len(images) >= MAX_IMAGES:
                bundle.errors.append(f"{name or 'photo'}: only {MAX_IMAGES} photos are read at once, so this one was left out")
                continue
            images.append(
                MediaItem(
                    kind="image",
                    data_url=str(attachment.data_url),
                    label=_label_for(len(images) + 1, name, "image", None),
                    name=name,
                    width=int(attachment.width or 0),
                    height=int(attachment.height or 0),
                )
            )
            continue

        if kind == "frame":
            stamp = float(attachment.timestamp or 0.0)
            frame_entries += 1
            if name:
                video_names.setdefault(name, float(attachment.duration or 0.0))
            reason, _mime, _raw = _check_image(attachment.data_url or "", (attachment.mime or "").lower())
            if reason:
                bundle.failed += 1
                if len(bundle.errors) < 6:
                    bundle.errors.append(f"frame at {stamp:.1f}s: {reason}")
                continue
            if len(frames) >= MAX_FRAMES:
                continue
            frames.append(
                MediaItem(
                    kind="frame",
                    data_url=str(attachment.data_url),
                    label=_label_for(len(frames) + 1, name, "frame", stamp),
                    timestamp=stamp,
                    name=name,
                    width=int(attachment.width or 0),
                    height=int(attachment.height or 0),
                )
            )
            continue

        if kind == "video":
            # The clip's own entry: it carries its facts and its failure. A clip
            # with a still attached (a poster) is that still for the coach.
            bundle.videos += 1
            if name:
                video_names.setdefault(name, float(attachment.duration or 0.0))
            if attachment.data_url:
                reason, _mime, _raw = _check_image(
                    attachment.data_url, (attachment.mime or "").lower()
                )
                if not reason and len(images) < MAX_IMAGES:
                    images.append(
                        MediaItem(
                            kind="image",
                            data_url=str(attachment.data_url),
                            label=_label_for(len(images) + 1, name or "the clip", "image", None),
                            name=name,
                        )
                    )
            continue

        # Audio and other files: the coach is told they came, not shown them.
        if kind not in ("audio", "file", ""):
            bundle.errors.append(f"{name or kind}: a {kind} file is not read yet")

    if video_names and not frame_entries:
        # The clip arrived with its facts but not one frame was taken from it.
        bundle.failed += 1
        bundle.errors.append(
            "the clip could not be sampled into frames on the device, so its picture was not seen"
        )

    bundle.images = len(images)
    bundle.frames = len(frames)
    frames.sort(key=lambda item: item.timestamp or 0.0)
    bundle.items = images + frames
    return bundle
