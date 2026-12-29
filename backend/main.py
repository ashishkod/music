import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from database.connection import close_firebase_connection, connect_to_firebase, fb_state
from routes import (
    albums,
    artists,
    auth,
    favourites,
    history,
    lyrics,
    party,
    playback,
    playlists,
    search,
    songs,
    uploads,
)

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_to_firebase()
    yield
    await close_firebase_connection()


app = FastAPI(
    title="AudioFlow API",
    description="Audio-only music streaming & discovery backend powered by FastAPI, ytmusicapi, and Firebase.",
    version="1.1.0",
    lifespan=lifespan,
)

cors_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(search.router, prefix="/api")
app.include_router(songs.router, prefix="/api")
app.include_router(artists.router, prefix="/api")
app.include_router(albums.router, prefix="/api")
app.include_router(lyrics.router, prefix="/api")
app.include_router(playback.router, prefix="/api")
app.include_router(uploads.router, prefix="/api")
app.include_router(playlists.router, prefix="/api")
app.include_router(favourites.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(party.router, prefix="/api")


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "service": "AudioFlow",
        "database": "firebase-firestore",
        "firebase_connected": fb_state.db is not None,
        "firebase_error": fb_state.error,
    }
