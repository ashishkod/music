import json
from pathlib import Path
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query
from services.ytmusic_service import (
    _get_cached,
    _set_cached,
    get_ytmusic,
    normalize_song,
)

router = APIRouter(prefix="/party", tags=["Party"])

CATALOGUE_PATH = Path(__file__).resolve().parent.parent / "data" / "party_catalogue.json"
_catalogue_cache: Optional[List[Dict[str, Any]]] = None


def _load_catalogue() -> List[Dict[str, Any]]:
    global _catalogue_cache
    if _catalogue_cache is None:
        if not CATALOGUE_PATH.is_file():
            return []
        with open(CATALOGUE_PATH, "r", encoding="utf-8") as f:
            _catalogue_cache = json.load(f)
    return _catalogue_cache


@router.get("/categories")
async def list_party_categories():
    cats = _load_catalogue()
    return {
        "categories": [
            {
                "id": c["id"],
                "name": c["name"],
                "group": c["group"],
                "song_count": c["song_count"],
            }
            for c in cats
        ]
    }


@router.get("/categories/{category_id}")
async def get_party_category(
    category_id: str,
    q: Optional[str] = Query(default=None, description="Optional filter by song or artist"),
):
    cats = _load_catalogue()
    cat = next((c for c in cats if c["id"] == category_id), None)
    if not cat:
        raise HTTPException(status_code=404, detail="Party category not found")

    songs = cat["songs"]
    if q and q.strip():
        needle = q.strip().lower()
        songs = [
            s
            for s in songs
            if needle in s["title"].lower() or needle in s["artist"].lower()
        ]

    return {
        "id": cat["id"],
        "name": cat["name"],
        "group": cat["group"],
        "song_count": len(songs),
        "songs": songs,
    }


@router.get("/resolve")
async def resolve_party_song(
    title: str = Query(..., min_length=1),
    artist: str = Query(default=""),
):
    """Resolve a song from the Excel catalogue to a playable YouTube Music video_id & artwork."""
    clean_title = title.strip()
    clean_artist = artist.strip()
    # Use primary artist for cleaner search results when many collaborators are listed
    primary_artist = clean_artist.split(",")[0].split("&")[0].strip() if clean_artist else ""
    query = f"{clean_title} {primary_artist}".strip()

    cache_key = f"party_resolve:{query.lower()}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    try:
        results = ytm.search(query, filter="songs", limit=3)
        if not results:
            results = ytm.search(clean_title, filter="songs", limit=3)
        if not results:
            results = ytm.search(query, limit=3)

        for item in results:
            norm = normalize_song(item)
            if norm and norm.get("video_id"):
                return _set_cached(cache_key, norm)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Could not resolve song: {str(exc)}")

    raise HTTPException(status_code=404, detail=f"No playable match found for '{clean_title}'")
