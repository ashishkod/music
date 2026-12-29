from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from models.playlist import PlaylistCreate, PlaylistUpdate, TrackItem
from services.auth_service import get_current_user_id
from services.playlist_service import (
    _playlists_ref,
    create_user_playlist,
    get_user_playlist,
    list_user_playlists,
    serialize_playlist,
)
from services.ytmusic_service import get_yt_playlist_details

router = APIRouter(tags=["Playlists"])


class PlaylistImportRequest(BaseModel):
    url: str = Field(..., min_length=2)
    name: Optional[str] = None


@router.get("/playlists")
async def get_playlists(user_id: str = Depends(get_current_user_id)):
    playlists = await list_user_playlists(user_id)
    return {"playlists": playlists}


@router.post("/playlists", status_code=status.HTTP_201_CREATED)
async def create_playlist(
    body: PlaylistCreate,
    user_id: str = Depends(get_current_user_id),
):
    return await create_user_playlist(
        user_id=user_id,
        name=body.name.strip(),
        description=body.description or "",
        artwork=body.artwork,
    )


@router.post("/playlists/import", status_code=status.HTTP_201_CREATED)
async def import_playlist_from_link(
    body: PlaylistImportRequest,
    user_id: str = Depends(get_current_user_id),
):
    try:
        yt_pl = get_yt_playlist_details(body.url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Could not fetch playlist from YouTube Music: {str(exc)}",
        )

    if not yt_pl["tracks"]:
        raise HTTPException(
            status_code=404,
            detail="No playable tracks found in this playlist. Make sure the playlist is public.",
        )

    now = datetime.now(timezone.utc)
    doc_data = {
        "user_id": user_id,
        "name": (body.name or "").strip() or yt_pl["title"],
        "description": yt_pl.get("description", ""),
        "artwork": yt_pl.get("artwork"),
        "songs": yt_pl["tracks"],
        "source_playlist_id": yt_pl["id"],
        "created_at": now,
        "updated_at": now,
    }
    _, ref = _playlists_ref(user_id).add(doc_data)
    return serialize_playlist(ref.id, doc_data, user_id)


@router.get("/playlists/{playlist_id}")
async def get_playlist(
    playlist_id: str,
    user_id: str = Depends(get_current_user_id),
):
    playlist = await get_user_playlist(playlist_id, user_id)
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    return playlist


@router.put("/playlists/{playlist_id}")
async def update_playlist(
    playlist_id: str,
    body: PlaylistUpdate,
    user_id: str = Depends(get_current_user_id),
):
    ref = _playlists_ref(user_id).document(playlist_id)
    snap = ref.get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Playlist not found")

    updates: dict = {"updated_at": datetime.now(timezone.utc)}
    if body.name is not None:
        updates["name"] = body.name.strip()
    if body.description is not None:
        updates["description"] = body.description
    if body.artwork is not None:
        updates["artwork"] = body.artwork
    if body.songs is not None:
        updates["songs"] = [s.model_dump() for s in body.songs]

    ref.update(updates)
    updated_snap = ref.get()
    return serialize_playlist(updated_snap.id, updated_snap.to_dict() or {}, user_id)


@router.delete("/playlists/{playlist_id}")
async def delete_playlist(
    playlist_id: str,
    user_id: str = Depends(get_current_user_id),
):
    ref = _playlists_ref(user_id).document(playlist_id)
    if not ref.get().exists:
        raise HTTPException(status_code=404, detail="Playlist not found")
    ref.delete()
    return {"deleted": True, "id": playlist_id}


@router.post("/playlists/{playlist_id}/songs")
async def add_song_to_playlist(
    playlist_id: str,
    song: TrackItem,
    user_id: str = Depends(get_current_user_id),
):
    ref = _playlists_ref(user_id).document(playlist_id)
    snap = ref.get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Playlist not found")

    existing = snap.to_dict() or {}
    songs = existing.get("songs", [])
    if not any(s.get("id") == song.id for s in songs):
        songs.append(song.model_dump())

    artwork = existing.get("artwork") or song.artwork
    ref.update({
        "songs": songs,
        "artwork": artwork,
        "updated_at": datetime.now(timezone.utc),
    })
    updated = ref.get()
    return serialize_playlist(updated.id, updated.to_dict() or {}, user_id)


@router.delete("/playlists/{playlist_id}/songs/{song_id}")
async def remove_song_from_playlist(
    playlist_id: str,
    song_id: str,
    user_id: str = Depends(get_current_user_id),
):
    ref = _playlists_ref(user_id).document(playlist_id)
    snap = ref.get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Playlist not found")

    existing = snap.to_dict() or {}
    songs = [s for s in existing.get("songs", []) if s.get("id") != song_id]
    ref.update({"songs": songs, "updated_at": datetime.now(timezone.utc)})
    updated = ref.get()
    return serialize_playlist(updated.id, updated.to_dict() or {}, user_id)
