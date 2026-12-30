from concurrent.futures import ThreadPoolExecutor
import time
from typing import Any, Dict, List, Optional
from urllib.parse import parse_qs, urlparse
from ytmusicapi import YTMusic

_ytm: Optional[YTMusic] = None
_cache: Dict[str, tuple[float, Any]] = {}
CACHE_TTL_SECONDS = 300


def get_ytmusic() -> YTMusic:
    global _ytm
    if _ytm is None:
        _ytm = YTMusic()
    return _ytm


def _get_cached(key: str) -> Optional[Any]:
    entry = _cache.get(key)
    if entry and (time.time() - entry[0]) < CACHE_TTL_SECONDS:
        return entry[1]
    return None


def _set_cached(key: str, value: Any) -> Any:
    if len(_cache) > 200:
        _cache.clear()
    _cache[key] = (time.time(), value)
    return value


def _pick_best_thumbnail(thumbnails: Optional[List[Dict[str, Any]]]) -> Optional[str]:
    if not thumbnails:
        return None
    best = max(thumbnails, key=lambda t: t.get("width", 0) * t.get("height", 0))
    url = best.get("url")
    if url and "lh3.googleusercontent.com" in url and "=w" in url:
        # Upgrade Google thumbnail resolution for crisp artwork
        url = url.split("=")[0] + "=w544-h544-l90-rj"
    return url


def _parse_duration_seconds(duration_text: Optional[str]) -> Optional[int]:
    if not duration_text:
        return None
    parts = duration_text.strip().split(":")
    try:
        nums = [int(p) for p in parts]
        if len(nums) == 2:
            return nums[0] * 60 + nums[1]
        if len(nums) == 3:
            return nums[0] * 3600 + nums[1] * 60 + nums[2]
    except ValueError:
        return None
    return None


def _format_artists(artists: Optional[List[Dict[str, Any]]]) -> str:
    if not artists:
        return "Unknown Artist"
    names = [a.get("name", "") for a in artists if a.get("name")]
    return ", ".join(names) if names else "Unknown Artist"


def normalize_song(item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    video_id = item.get("videoId")
    if not video_id:
        return None
    duration_text = item.get("duration")
    duration_sec = item.get("duration_seconds") or _parse_duration_seconds(duration_text)
    album_obj = item.get("album")
    album_name = album_obj.get("name") if isinstance(album_obj, dict) else album_obj
    return {
        "id": video_id,
        "video_id": video_id,
        "title": item.get("title") or "Untitled Track",
        "artist": _format_artists(item.get("artists")),
        "artists": item.get("artists") or [],
        "album": album_name,
        "artwork": _pick_best_thumbnail(item.get("thumbnails")),
        "duration": duration_sec,
        "duration_text": duration_text,
        "source_type": "ytmusic",
        "playable": False,
    }


def normalize_artist(item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    browse_id = item.get("browseId")
    if not browse_id:
        return None
    return {
        "id": browse_id,
        "name": item.get("artist") or item.get("title") or "Unknown Artist",
        "artwork": _pick_best_thumbnail(item.get("thumbnails")),
        "subscribers": item.get("subscribers"),
    }


def normalize_album(item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    browse_id = item.get("browseId")
    if not browse_id:
        return None
    return {
        "id": browse_id,
        "title": item.get("title") or "Untitled Album",
        "artist": _format_artists(item.get("artists")),
        "year": item.get("year"),
        "artwork": _pick_best_thumbnail(item.get("thumbnails")),
    }


def normalize_playlist(item: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    browse_id = item.get("browseId") or item.get("playlistId")
    if not browse_id:
        return None
    return {
        "id": browse_id,
        "title": item.get("title") or "Untitled Playlist",
        "author": item.get("author") or _format_artists(item.get("artists")),
        "item_count": item.get("itemCount"),
        "artwork": _pick_best_thumbnail(item.get("thumbnails")),
    }


def search_music(query: str, filter_type: Optional[str] = None, limit: int = 20) -> Dict[str, Any]:
    cleaned = (query or "").strip()
    if not cleaned:
        return {"songs": [], "artists": [], "albums": [], "playlists": []}

    cache_key = f"search:{cleaned}:{filter_type}:{limit}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    songs: List[Dict[str, Any]] = []
    artists: List[Dict[str, Any]] = []
    albums: List[Dict[str, Any]] = []
    playlists: List[Dict[str, Any]] = []

    def _fetch(kind: str, search_limit: int):
        return kind, ytm.search(cleaned, filter=kind, limit=search_limit)

    tasks: List[tuple[str, int]] = []
    if filter_type in (None, "all", "songs"):
        tasks.append(("songs", limit))
    if filter_type in (None, "all", "artists"):
        tasks.append(("artists", min(limit, 10)))
    if filter_type in (None, "all", "albums"):
        tasks.append(("albums", min(limit, 10)))
    if filter_type in (None, "all", "playlists"):
        tasks.append(("playlists", min(limit, 10)))

    raw_by_kind: Dict[str, List[Dict[str, Any]]] = {}
    if len(tasks) > 1:
        with ThreadPoolExecutor(max_workers=len(tasks)) as pool:
            for kind, raw in pool.map(lambda args: _fetch(*args), tasks):
                raw_by_kind[kind] = raw
    elif len(tasks) == 1:
        kind, raw = _fetch(*tasks[0])
        raw_by_kind[kind] = raw

    for item in raw_by_kind.get("songs", []):
        norm = normalize_song(item)
        if norm:
            songs.append(norm)
    for item in raw_by_kind.get("artists", []):
        norm = normalize_artist(item)
        if norm:
            artists.append(norm)
    for item in raw_by_kind.get("albums", []):
        norm = normalize_album(item)
        if norm:
            albums.append(norm)
    for item in raw_by_kind.get("playlists", []):
        norm = normalize_playlist(item)
        if norm:
            playlists.append(norm)

    result = {
        "songs": songs,
        "artists": artists,
        "albums": albums,
        "playlists": playlists,
    }
    return _set_cached(cache_key, result)


def get_trending() -> Dict[str, Any]:
    cache_key = "trending:global"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    charts = ytm.get_charts(country="ZZ")
    songs: List[Dict[str, Any]] = []
    artists: List[Dict[str, Any]] = []

    def _extract_items(section: Any) -> List[Dict[str, Any]]:
        if isinstance(section, list):
            return section
        if isinstance(section, dict):
            return section.get("items") or section.get("results") or []
        return []

    raw_song_items = _extract_items(charts.get("songs")) or _extract_items(charts.get("videos"))
    for item in raw_song_items:
        norm = normalize_song(item)
        if norm:
            songs.append(norm)

    for item in _extract_items(charts.get("artists")):
        norm = normalize_artist(item)
        if norm:
            artists.append(norm)

    # Fallback if charts returned empty songs
    if not songs:
        raw_songs = ytm.search("top hits", filter="songs", limit=15)
        for item in raw_songs:
            norm = normalize_song(item)
            if norm:
                songs.append(norm)

    result = {"songs": songs[:20], "artists": artists[:10]}
    return _set_cached(cache_key, result)


def get_song_details(video_id: str) -> Dict[str, Any]:
    cache_key = f"song:{video_id}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    data = ytm.get_song(video_id)
    vd = data.get("videoDetails", {})
    thumbs = (vd.get("thumbnail") or {}).get("thumbnails", [])
    length_sec = vd.get("lengthSeconds")
    duration_sec = int(length_sec) if length_sec and str(length_sec).isdigit() else None
    duration_text = None
    if duration_sec is not None:
        mins, secs = divmod(duration_sec, 60)
        duration_text = f"{mins}:{secs:02d}"

    result = {
        "id": vd.get("videoId") or video_id,
        "video_id": vd.get("videoId") or video_id,
        "title": vd.get("title") or "Unknown Track",
        "artist": vd.get("author") or "Unknown Artist",
        "album": None,
        "artwork": _pick_best_thumbnail(thumbs),
        "duration": duration_sec,
        "duration_text": duration_text,
        "source_type": "ytmusic",
        "playable": False,
    }
    return _set_cached(cache_key, result)


def get_artist_details(artist_id: str) -> Dict[str, Any]:
    cache_key = f"artist:{artist_id}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    data = ytm.get_artist(artist_id)
    songs = []
    for item in (data.get("songs", {}) or {}).get("results", []):
        norm = normalize_song(item)
        if norm:
            songs.append(norm)
    albums = []
    for item in (data.get("albums", {}) or {}).get("results", []):
        norm = normalize_album(item)
        if norm:
            albums.append(norm)

    result = {
        "id": artist_id,
        "name": data.get("name") or "Unknown Artist",
        "description": data.get("description") or "",
        "subscribers": data.get("subscribers"),
        "artwork": _pick_best_thumbnail(data.get("thumbnails")),
        "songs": songs,
        "albums": albums,
    }
    return _set_cached(cache_key, result)


def get_album_details(album_id: str) -> Dict[str, Any]:
    cache_key = f"album:{album_id}"
    cached = _get_cached(cache_key)
    if cached is not None:
        return cached

    ytm = get_ytmusic()
    data = ytm.get_album(album_id)
    album_art = _pick_best_thumbnail(data.get("thumbnails"))
    tracks = []
    for item in data.get("tracks", []):
        norm = normalize_song(item)
        if norm:
            if not norm["artwork"]:
                norm["artwork"] = album_art
            if not norm["album"]:
                norm["album"] = data.get("title")
            tracks.append(norm)

    result = {
        "id": album_id,
        "title": data.get("title") or "Unknown Album",
        "artist": _format_artists(data.get("artists")),
        "year": data.get("year"),
        "artwork": album_art,
        "track_count": data.get("trackCount") or len(tracks),
        "tracks": tracks,
    }
    return _set_cached(cache_key, result)


def extract_playlist_id(url_or_id: str) -> str:
    """Extract YouTube / YT Music playlist ID from a URL or raw ID string."""
    raw = (url_or_id or "").strip()
    if not raw:
        raise ValueError("Playlist link or ID is required")

    if "list=" in raw or raw.startswith("http://") or raw.startswith("https://"):
        candidate = raw if raw.startswith(("http://", "https://")) else f"https://{raw}"
        parsed = urlparse(candidate)
        qs = parse_qs(parsed.query)
        if "list" in qs and qs["list"]:
            pid = qs["list"][0].strip()
        else:
            raise ValueError("No playlist 'list=' parameter found in the provided URL")
    else:
        pid = raw

    if pid.startswith("VL") and len(pid) > 2:
        pid = pid[2:]
    return pid


def get_yt_playlist_details(url_or_id: str, limit: int = 100) -> Dict[str, Any]:
    """Fetch a public YouTube Music playlist and normalize its tracks."""
    playlist_id = extract_playlist_id(url_or_id)
    ytm = get_ytmusic()
    data = ytm.get_playlist(playlist_id, limit=limit)
    artwork = _pick_best_thumbnail(data.get("thumbnails"))

    tracks: List[Dict[str, Any]] = []
    for item in data.get("tracks", []):
        norm = normalize_song(item)
        if norm:
            if not norm["artwork"]:
                norm["artwork"] = artwork
            tracks.append(norm)

    return {
        "id": playlist_id,
        "title": data.get("title") or "Imported Playlist",
        "description": data.get("description") or "",
        "artwork": artwork or (tracks[0]["artwork"] if tracks else None),
        "tracks": tracks,
    }
