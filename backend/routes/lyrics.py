from fastapi import APIRouter
from services.lyrics_service import fetch_lyrics

router = APIRouter(tags=["Lyrics"])


@router.get("/lyrics/{video_id}")
async def lyrics_endpoint(video_id: str):
    return fetch_lyrics(video_id)
