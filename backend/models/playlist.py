from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class TrackItem(BaseModel):
    id: str
    title: str
    artist: str = "Unknown Artist"
    album: Optional[str] = None
    artwork: Optional[str] = None
    duration: Optional[int] = None  # seconds
    duration_text: Optional[str] = None
    source_type: str = "ytmusic"  # "ytmusic" | "local" | "authorised"
    video_id: Optional[str] = None
    stream_url: Optional[str] = None


class PlaylistCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = ""
    artwork: Optional[str] = None


class PlaylistUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    artwork: Optional[str] = None
    songs: Optional[List[TrackItem]] = None


class PlaylistResponse(BaseModel):
    id: str
    user_id: str
    name: str
    description: str = ""
    artwork: Optional[str] = None
    songs: List[TrackItem] = []
    created_at: datetime
    updated_at: datetime
