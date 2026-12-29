# AudioFlow — Audio-Only Music Streaming (Firebase Edition)

AudioFlow is a full-stack, responsive, audio-only music discovery and local streaming web application built with **React + Vite + Tailwind CSS + Firebase Auth** on the frontend and **FastAPI + ytmusicapi + Cloud Firestore** on the backend.

## Features

- **Reference-inspired Dark Plum & Lime UI** (`#100C15`, `#C5F45B`, `#C94CEB`, `#F05BBF`)
- **Home, Party (Hindi, Punjabi, Vibes & Regional), Explore, Search, My Music, Playlists, Favourites, Now Playing, and Settings**
- **Music Discovery (`ytmusicapi`)**: Search songs, artists, albums, and playlists with 400ms debouncing, loading skeletons, and metadata/lyrics lookup
- **Audio-Only Playback Engine**: Hidden YouTube IFrame audio player for discovery/Party tracks + HTML5 Audio element with HTTP Range (`206 Partial Content`) streaming for local uploads
- **Local Music Library**: Upload MP3, WAV, FLAC, M4A, or OGG files with automatic metadata & embedded artwork extraction (`mutagen`)
- **Firebase Persistence**: Cloud Firestore for Playlists, Liked Songs, Listening History, User Preferences, and Upload Metadata, plus Firebase Authentication (with Guest Mode enabled by default)

---

## Firebase Setup & Local Execution (Linux Mint)

### 1. Firebase Project Setup
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Cloud Firestore** (in Native mode).
3. Enable **Authentication** → **Email/Password** sign-in provider.
4. **Backend Service Account**:
   - Go to **Project Settings → Service Accounts → Generate new private key**.
   - Save the downloaded JSON file as `backend/serviceAccountKey.json`.
5. **Frontend Web Config**:
   - Go to **Project Settings → General → Your apps → Web app**.
   - Copy `frontend/.env.example` to `frontend/.env` and fill in `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, and `VITE_FIREBASE_APP_ID`.

### 2. Backend Setup
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.
