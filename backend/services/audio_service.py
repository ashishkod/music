import os
import re
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import urlparse
from database.connection import get_database

UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "media/uploads")).resolve()
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".mp3", ".wav", ".flac", ".m4a", ".ogg"}
SAFE_TRACK_ID_RE = re.compile(r"^[a-fA-F0-9\-]{8,64}$")


class PlaybackProvider(ABC):
    @abstractmethod
    async def resolve_stream(self, track_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Return authorised playable stream info or None if unavailable."""
        raise NotImplementedError


class LocalAudioProvider(PlaybackProvider):
    """Resolves user-uploaded local audio files stored in UPLOAD_DIR."""

    async def resolve_stream(self, track_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        if not SAFE_TRACK_ID_RE.match(track_id):
            return None
        db = get_database()
        snap = db.collection("uploads").document(track_id).get()
        if not snap.exists:
            return None
        doc = snap.to_dict() or {}
        if doc.get("user_id") not in ("guest", user_id):
            return None

        filename = os.path.basename(doc["stored_filename"])
        file_path = (UPLOAD_DIR / filename).resolve()
        if not str(file_path).startswith(str(UPLOAD_DIR)) or not file_path.is_file():
            return None

        return {
            "track_id": track_id,
            "playable": True,
            "source_type": "local",
            "stream_url": f"/api/uploads/{track_id}/stream",
            "mime_type": doc.get("mime_type", "audio/mpeg"),
            "title": doc.get("title"),
            "artist": doc.get("artist"),
            "artwork": doc.get("artwork"),
            "duration": doc.get("duration"),
        }


class AuthorisedStreamProvider(PlaybackProvider):
    """Resolves explicitly authorised audio stream URLs registered in Firestore."""

    async def resolve_stream(self, track_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        db = get_database()
        snap = db.collection("authorised_streams").document(track_id).get()
        if not snap.exists:
            return None
        doc = snap.to_dict() or {}
        url = doc.get("stream_url", "")
        parsed = urlparse(url)
        if parsed.scheme not in ("http", "https") or not parsed.netloc:
            return None
        return {
            "track_id": track_id,
            "playable": True,
            "source_type": "authorised",
            "stream_url": url,
            "mime_type": doc.get("mime_type", "audio/mpeg"),
            "title": doc.get("title"),
            "artist": doc.get("artist"),
            "artwork": doc.get("artwork"),
            "duration": doc.get("duration"),
        }


_providers = [LocalAudioProvider(), AuthorisedStreamProvider()]


async def resolve_playback_source(track_id: str, user_id: str) -> Dict[str, Any]:
    """Attempt to resolve a valid, authorised audio stream for the given track_id."""
    for provider in _providers:
        result = await provider.resolve_stream(track_id, user_id)
        if result is not None:
            return result

    return {
        "track_id": track_id,
        "playable": False,
        "source_type": "unavailable",
        "stream_url": None,
        "reason": "No authorised audio stream available for this track.",
    }
