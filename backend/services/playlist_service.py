from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from google.cloud import firestore
from database.connection import get_database


def _playlists_ref(user_id: str):
    db = get_database()
    return db.collection("users").document(user_id).collection("playlists")


def serialize_playlist(doc_id: str, data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
    return {
        "id": doc_id,
        "user_id": user_id,
        "name": data.get("name", "Untitled Playlist"),
        "description": data.get("description", ""),
        "artwork": data.get("artwork"),
        "songs": data.get("songs", []),
        "created_at": data.get("created_at"),
        "updated_at": data.get("updated_at"),
    }


async def list_user_playlists(user_id: str) -> List[Dict[str, Any]]:
    docs = (
        _playlists_ref(user_id)
        .order_by("updated_at", direction=firestore.Query.DESCENDING)
        .limit(100)
        .stream()
    )
    return [serialize_playlist(d.id, d.to_dict() or {}, user_id) for d in docs]


async def create_user_playlist(
    user_id: str, name: str, description: str = "", artwork: Optional[str] = None
) -> Dict[str, Any]:
    now = datetime.now(timezone.utc)
    doc_data = {
        "user_id": user_id,
        "name": name,
        "description": description or "",
        "artwork": artwork,
        "songs": [],
        "created_at": now,
        "updated_at": now,
    }
    _, ref = _playlists_ref(user_id).add(doc_data)
    return serialize_playlist(ref.id, doc_data, user_id)


async def get_user_playlist(playlist_id: str, user_id: str) -> Optional[Dict[str, Any]]:
    snap = _playlists_ref(user_id).document(playlist_id).get()
    if not snap.exists:
        return None
    return serialize_playlist(snap.id, snap.to_dict() or {}, user_id)
