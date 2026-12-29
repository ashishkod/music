from fastapi import APIRouter, Depends
from services.audio_service import resolve_playback_source
from services.auth_service import get_current_user_id

router = APIRouter(tags=["Playback"])


@router.get("/playback/{track_id}")
async def get_playback_source(
    track_id: str,
    user_id: str = Depends(get_current_user_id),
):
    return await resolve_playback_source(track_id, user_id)
