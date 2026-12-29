from fastapi import APIRouter, HTTPException
from services.ytmusic_service import get_album_details

router = APIRouter(tags=["Albums"])


@router.get("/albums/{album_id}")
async def album_details_endpoint(album_id: str):
    try:
        return get_album_details(album_id)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Album metadata unavailable: {str(exc)}")
