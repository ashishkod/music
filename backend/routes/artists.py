from fastapi import APIRouter, HTTPException
from services.ytmusic_service import get_artist_details

router = APIRouter(tags=["Artists"])


@router.get("/artists/{artist_id}")
async def artist_details_endpoint(artist_id: str):
    try:
        return get_artist_details(artist_id)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Artist metadata unavailable: {str(exc)}")
