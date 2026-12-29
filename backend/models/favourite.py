from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class FavouriteCreate(BaseModel):
    song_id: str
    title: str
    artist: str = "Unknown Artist"
    album: Optional[str] = None
    artwork: Optional[str] = None
    duration: Optional[int] = None
    duration_text: Optional[str] = None
    source_type: str = "ytmusic"
    video_id: Optional[str] = None
    stream_url: Optional[str] = None


class FavouriteResponse(FavouriteCreate):
    id: str
    user_id: str
    created_at: datetime
