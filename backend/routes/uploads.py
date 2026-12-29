import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
import aiofiles
from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile, status
from fastapi.responses import FileResponse, Response, StreamingResponse
from google.cloud import firestore
from mutagen import File as MutagenFile
from database.connection import get_database
from services.audio_service import ALLOWED_EXTENSIONS, SAFE_TRACK_ID_RE, UPLOAD_DIR
from services.auth_service import get_current_user_id

router = APIRouter(tags=["Library & Uploads"])

MAX_UPLOAD_SIZE_MB = int(os.getenv("MAX_UPLOAD_SIZE_MB", "50"))
MAX_UPLOAD_BYTES = MAX_UPLOAD_SIZE_MB * 1024 * 1024

MIME_MAP = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".flac": "audio/flac",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
}


def _extract_audio_metadata(file_path: Path, fallback_title: str) -> dict:
    title = fallback_title
    artist = "Local Artist"
    album = "Local Library"
    duration = None
    artwork_bytes = None
    artwork_mime = None

    try:
        audio = MutagenFile(str(file_path), easy=True)
        if audio is not None:
            if audio.info and getattr(audio.info, "length", None):
                duration = int(round(audio.info.length))
            if "title" in audio and audio["title"]:
                title = str(audio["title"][0])
            if "artist" in audio and audio["artist"]:
                artist = str(audio["artist"][0])
            if "album" in audio and audio["album"]:
                album = str(audio["album"][0])

        raw_audio = MutagenFile(str(file_path))
        if raw_audio is not None and raw_audio.tags:
            for key, tag in raw_audio.tags.items():
                if key.startswith("APIC:") and hasattr(tag, "data"):
                    artwork_bytes = tag.data
                    artwork_mime = getattr(tag, "mime", "image/jpeg")
                    break
            if artwork_bytes is None and hasattr(raw_audio, "pictures") and raw_audio.pictures:
                pic = raw_audio.pictures[0]
                artwork_bytes = pic.data
                artwork_mime = pic.mime or "image/jpeg"
    except Exception:
        pass

    duration_text = None
    if duration is not None:
        mins, secs = divmod(duration, 60)
        duration_text = f"{mins}:{secs:02d}"

    return {
        "title": title,
        "artist": artist,
        "album": album,
        "duration": duration,
        "duration_text": duration_text,
        "artwork_bytes": artwork_bytes,
        "artwork_mime": artwork_mime,
    }


def _serialize_upload(doc: dict) -> dict:
    return {
        "id": doc["track_id"],
        "track_id": doc["track_id"],
        "title": doc["title"],
        "artist": doc.get("artist", "Local Artist"),
        "album": doc.get("album", "Local Library"),
        "duration": doc.get("duration"),
        "duration_text": doc.get("duration_text"),
        "artwork": doc.get("artwork"),
        "mime_type": doc.get("mime_type", "audio/mpeg"),
        "file_size": doc.get("file_size", 0),
        "source_type": "local",
        "playable": True,
        "stream_url": f"/api/uploads/{doc['track_id']}/stream",
        "created_at": doc.get("created_at"),
    }


@router.get("/library")
async def list_library(
    q: Optional[str] = None,
    user_id: str = Depends(get_current_user_id),
):
    db = get_database()
    allowed_owners = ["guest", user_id] if user_id != "guest" else ["guest"]
    docs_stream = (
        db.collection("uploads")
        .where("user_id", "in", allowed_owners)
        .limit(200)
        .stream()
    )
    tracks = [_serialize_upload(d.to_dict() or {}) for d in docs_stream]
    tracks.sort(key=lambda t: str(t.get("created_at") or ""), reverse=True)
    if q and q.strip():
        needle = q.strip().lower()
        tracks = [
            t
            for t in tracks
            if needle in (t.get("title") or "").lower()
            or needle in (t.get("artist") or "").lower()
            or needle in (t.get("album") or "").lower()
        ]
    return {"tracks": tracks}


@router.post("/uploads", status_code=status.HTTP_201_CREATED)
async def upload_audio(
    file: UploadFile = File(...),
    title: Optional[str] = Form(default=None),
    artist: Optional[str] = Form(default=None),
    album: Optional[str] = Form(default=None),
    user_id: str = Depends(get_current_user_id),
):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")

    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported audio format '{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    track_id = str(uuid.uuid4())
    stored_filename = f"{track_id}{ext}"
    dest_path = (UPLOAD_DIR / stored_filename).resolve()
    if not str(dest_path).startswith(str(UPLOAD_DIR)):
        raise HTTPException(status_code=400, detail="Invalid upload path")

    total_bytes = 0
    try:
        async with aiofiles.open(dest_path, "wb") as out:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                total_bytes += len(chunk)
                if total_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=f"File exceeds maximum size of {MAX_UPLOAD_SIZE_MB} MB",
                    )
                await out.write(chunk)
    except HTTPException:
        if dest_path.exists():
            dest_path.unlink(missing_ok=True)
        raise

    fallback_title = Path(file.filename).stem
    meta = _extract_audio_metadata(dest_path, fallback_title)

    artwork_url = None
    artwork_filename = None
    if meta["artwork_bytes"]:
        art_ext = ".png" if "png" in (meta["artwork_mime"] or "").lower() else ".jpg"
        artwork_filename = f"{track_id}_art{art_ext}"
        art_path = (UPLOAD_DIR / artwork_filename).resolve()
        async with aiofiles.open(art_path, "wb") as art_out:
            await art_out.write(meta["artwork_bytes"])
        artwork_url = f"/api/uploads/{track_id}/artwork"

    now = datetime.now(timezone.utc)
    doc = {
        "track_id": track_id,
        "user_id": user_id,
        "original_filename": os.path.basename(file.filename),
        "stored_filename": stored_filename,
        "artwork_filename": artwork_filename,
        "artwork": artwork_url,
        "title": (title or "").strip() or meta["title"],
        "artist": (artist or "").strip() or meta["artist"],
        "album": (album or "").strip() or meta["album"],
        "duration": meta["duration"],
        "duration_text": meta["duration_text"],
        "mime_type": MIME_MAP.get(ext, "audio/mpeg"),
        "file_size": total_bytes,
        "created_at": now,
    }
    db = get_database()
    db.collection("uploads").document(track_id).set(doc)
    return _serialize_upload(doc)


@router.get("/uploads/{track_id}/artwork")
async def get_upload_artwork(track_id: str):
    if not SAFE_TRACK_ID_RE.match(track_id):
        raise HTTPException(status_code=400, detail="Invalid track ID")
    db = get_database()
    snap = db.collection("uploads").document(track_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Artwork not found")
    doc = snap.to_dict() or {}
    if not doc.get("artwork_filename"):
        raise HTTPException(status_code=404, detail="Artwork not found")
    art_path = (UPLOAD_DIR / os.path.basename(doc["artwork_filename"])).resolve()
    if not str(art_path).startswith(str(UPLOAD_DIR)) or not art_path.is_file():
        raise HTTPException(status_code=404, detail="Artwork not found")
    return FileResponse(art_path)


@router.get("/uploads/{track_id}/stream")
async def stream_upload(track_id: str, request: Request):
    """Stream local audio file with HTTP Range (206 Partial Content) support."""
    if not SAFE_TRACK_ID_RE.match(track_id):
        raise HTTPException(status_code=400, detail="Invalid track ID")

    db = get_database()
    snap = db.collection("uploads").document(track_id).get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Track not found")
    doc = snap.to_dict() or {}

    filename = os.path.basename(doc["stored_filename"])
    file_path = (UPLOAD_DIR / filename).resolve()
    if not str(file_path).startswith(str(UPLOAD_DIR)) or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Audio file missing")

    file_size = file_path.stat().st_size
    mime_type = doc.get("mime_type", "audio/mpeg")
    range_header = request.headers.get("range")

    if not range_header:
        async def full_iter():
            async with aiofiles.open(file_path, "rb") as f:
                while chunk := await f.read(65536):
                    yield chunk

        return StreamingResponse(
            full_iter(),
            status_code=200,
            media_type=mime_type,
            headers={
                "Accept-Ranges": "bytes",
                "Content-Length": str(file_size),
            },
        )

    try:
        units, _, range_spec = range_header.partition("=")
        if units.strip().lower() != "bytes":
            raise ValueError("Unsupported range unit")
        start_str, _, end_str = range_spec.partition("-")
        start = int(start_str) if start_str.strip() else 0
        end = int(end_str) if end_str.strip() else file_size - 1
        if start < 0 or end >= file_size or start > end:
            return Response(status_code=416, headers={"Content-Range": f"bytes */{file_size}"})
    except ValueError:
        raise HTTPException(status_code=416, detail="Invalid Range header")

    content_length = end - start + 1

    async def range_iter():
        remaining = content_length
        async with aiofiles.open(file_path, "rb") as f:
            await f.seek(start)
            while remaining > 0:
                chunk = await f.read(min(65536, remaining))
                if not chunk:
                    break
                remaining -= len(chunk)
                yield chunk

    return StreamingResponse(
        range_iter(),
        status_code=206,
        media_type=mime_type,
        headers={
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(content_length),
        },
    )


@router.delete("/uploads/{track_id}")
async def delete_upload(
    track_id: str,
    user_id: str = Depends(get_current_user_id),
):
    if not SAFE_TRACK_ID_RE.match(track_id):
        raise HTTPException(status_code=400, detail="Invalid track ID")

    db = get_database()
    ref = db.collection("uploads").document(track_id)
    snap = ref.get()
    if not snap.exists:
        raise HTTPException(status_code=404, detail="Track not found")
    doc = snap.to_dict() or {}
    if doc.get("user_id") not in ("guest", user_id):
        raise HTTPException(status_code=403, detail="Not authorised to delete this track")

    filename = os.path.basename(doc["stored_filename"])
    file_path = (UPLOAD_DIR / filename).resolve()
    if str(file_path).startswith(str(UPLOAD_DIR)) and file_path.is_file():
        file_path.unlink(missing_ok=True)

    if doc.get("artwork_filename"):
        art_path = (UPLOAD_DIR / os.path.basename(doc["artwork_filename"])).resolve()
        if str(art_path).startswith(str(UPLOAD_DIR)) and art_path.is_file():
            art_path.unlink(missing_ok=True)

    ref.delete()
    return {"deleted": True, "track_id": track_id}
