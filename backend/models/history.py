from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class HistoryCreate(BaseModel):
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


class HistoryResponse(HistoryCreate):
    id: str
    user_id: str
    played_at: datetime
