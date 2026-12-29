from datetime import datetime, timezone
from fastapi import APIRouter, Depends, status
from google.cloud import firestore
from database.connection import get_database
from models.favourite import FavouriteCreate
from services.auth_service import get_current_user_id

router = APIRouter(tags=["Favourites"])


def _favs_ref(user_id: str):
    return get_database().collection("users").document(user_id).collection("favourites")


def _serialize_fav(doc_id: str, doc: dict, user_id: str) -> dict:
    return {
        "id": doc.get("song_id", doc_id),
        "song_id": doc.get("song_id", doc_id),
        "user_id": user_id,
        "title": doc.get("title", "Untitled"),
        "artist": doc.get("artist", "Unknown Artist"),
        "album": doc.get("album"),
        "artwork": doc.get("artwork"),
        "duration": doc.get("duration"),
        "duration_text": doc.get("duration_text"),
        "source_type": doc.get("source_type", "ytmusic"),
        "video_id": doc.get("video_id"),
        "stream_url": doc.get("stream_url"),
        "created_at": doc.get("created_at"),
    }


@router.get("/favourites")
async def get_favourites(user_id: str = Depends(get_current_user_id)):
    docs = (
        _favs_ref(user_id)
        .order_by("created_at", direction=firestore.Query.DESCENDING)
        .limit(500)
        .stream()
    )
    return {"favourites": [_serialize_fav(d.id, d.to_dict() or {}, user_id) for d in docs]}


@router.post("/favourites", status_code=status.HTTP_201_CREATED)
async def add_favourite(
    body: FavouriteCreate,
    user_id: str = Depends(get_current_user_id),
):
    now = datetime.now(timezone.utc)
    doc = {
        "user_id": user_id,
        "song_id": body.song_id,
        "title": body.title,
        "artist": body.artist,
        "album": body.album,
        "artwork": body.artwork,
        "duration": body.duration,
        "duration_text": body.duration_text,
        "source_type": body.source_type,
        "video_id": body.video_id,
        "stream_url": body.stream_url,
        "created_at": now,
    }
    safe_doc_id = body.song_id.replace("/", "_")
    _favs_ref(user_id).document(safe_doc_id).set(doc)
    return _serialize_fav(safe_doc_id, doc, user_id)


@router.delete("/favourites/{song_id}")
async def remove_favourite(
    song_id: str,
    user_id: str = Depends(get_current_user_id),
):
    safe_doc_id = song_id.replace("/", "_")
    _favs_ref(user_id).document(safe_doc_id).delete()
    return {"removed": True, "song_id": song_id}
