from fastapi import APIRouter, HTTPException
from services.ytmusic_service import get_song_details

router = APIRouter(tags=["Songs"])


@router.get("/songs/{song_id}")
async def song_details_endpoint(song_id: str):
    try:
        return get_song_details(song_id)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Song metadata unavailable: {str(exc)}")
