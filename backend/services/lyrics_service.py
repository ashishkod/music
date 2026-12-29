from typing import Any, Dict
from services.ytmusic_service import get_ytmusic, _get_cached, _set_cached


def fetch_lyrics(video_id: str) -> Dict[str, Any]:
    """Fetch lyrics via ytmusicapi watch playlist when available. Never invents lyrics."""
    cache_key = f"lyrics:{video_id}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    try:
        ytm = get_ytmusic()
        watch = ytm.get_watch_playlist(videoId=video_id)
        lyrics_browse_id = watch.get("lyrics")
        if not lyrics_browse_id:
            return _set_cached(
                cache_key,
                {
                    "video_id": video_id,
                    "available": False,
                    "lyrics": None,
                    "source": None,
                    "message": "Lyrics not available",
                },
            )

        lyrics_data = ytm.get_lyrics(lyrics_browse_id)
        text = lyrics_data.get("lyrics") if isinstance(lyrics_data, dict) else None
        if not text:
            return _set_cached(
                cache_key,
                {
                    "video_id": video_id,
                    "available": False,
                    "lyrics": None,
                    "source": None,
                    "message": "Lyrics not available",
                },
            )

        return _set_cached(
            cache_key,
            {
                "video_id": video_id,
                "available": True,
                "lyrics": text,
                "source": lyrics_data.get("source") or "YouTube Music",
                "message": None,
            },
        )
    except Exception:
        return {
            "video_id": video_id,
            "available": False,
            "lyrics": None,
            "source": None,
            "message": "Lyrics not available",
        }
