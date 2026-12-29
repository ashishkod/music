from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1)


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    avatar: Optional[str] = None
    created_at: datetime


class UserPreferences(BaseModel):
    theme: str = "dark-plum"
    default_volume: float = Field(default=0.8, ge=0.0, le=1.0)
    autoplay_next: bool = True
    shuffle_default: bool = False
    display_name: str = "Ashish Bhai"
