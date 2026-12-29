from typing import Optional
from fastapi import APIRouter, HTTPException, Query
from services.ytmusic_service import search_music, get_trending

router = APIRouter(tags=["Discovery"])


@router.get("/search")
async def search_endpoint(
    q: str = Query(default="", description="Search query"),
    filter: Optional[str] = Query(default=None, description="all|songs|artists|albums|playlists"),
    limit: int = Query(default=20, ge=1, le=50),
):
    if not q.strip():
        return {"songs": [], "artists": [], "albums": [], "playlists": []}
    try:
        return search_music(q, filter_type=filter, limit=limit)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Music search unavailable: {str(exc)}")


@router.get("/trending")
async def trending_endpoint():
    try:
        return get_trending()
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Trending music unavailable: {str(exc)}")
