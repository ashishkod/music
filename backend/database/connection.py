import os
from pathlib import Path
from typing import Optional
import firebase_admin
from firebase_admin import credentials, firestore
from dotenv import load_dotenv

load_dotenv()

FIREBASE_CREDENTIALS_PATH = os.getenv("FIREBASE_CREDENTIALS_PATH", "serviceAccountKey.json")
FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "").strip() or None


class FirebaseState:
    app: Optional[firebase_admin.App] = None
    db: Optional[firestore.Client] = None
    error: Optional[str] = None


fb_state = FirebaseState()


async def connect_to_firebase() -> None:
    """Initialize Firebase Admin SDK and Firestore client."""
    if firebase_admin._apps:
        fb_state.app = firebase_admin.get_app()
        fb_state.db = firestore.client()
        fb_state.error = None
        return

    cred_path = Path(FIREBASE_CREDENTIALS_PATH)
    if not cred_path.is_absolute():
        cred_path = Path(__file__).resolve().parent.parent / cred_path

    try:
        if cred_path.is_file():
            cred = credentials.Certificate(str(cred_path))
            options = {"projectId": FIREBASE_PROJECT_ID} if FIREBASE_PROJECT_ID else None
            fb_state.app = firebase_admin.initialize_app(cred, options=options)
            fb_state.db = firestore.client()
            fb_state.error = None
        else:
            # Try Application Default Credentials (e.g. GOOGLE_APPLICATION_CREDENTIALS or GCP)
            cred = credentials.ApplicationDefault()
            options = {"projectId": FIREBASE_PROJECT_ID} if FIREBASE_PROJECT_ID else None
            fb_state.app = firebase_admin.initialize_app(cred, options=options)
            fb_state.db = firestore.client()
            fb_state.error = None
    except Exception as exc:
        fb_state.app = None
        fb_state.db = None
        fb_state.error = (
            f"Firebase is not configured yet ({exc}). "
            f"Place your Firebase service account JSON at '{cred_path}'."
        )


async def close_firebase_connection() -> None:
    """Cleanly release Firebase Admin app if initialized."""
    if fb_state.app is not None:
        try:
            firebase_admin.delete_app(fb_state.app)
        except Exception:
            pass
        fb_state.app = None
        fb_state.db = None


def get_database() -> firestore.Client:
    """Return active Firestore client, raising a clear error if unconfigured."""
    if fb_state.db is None:
        raise RuntimeError(
            fb_state.error
            or "Firestore is not initialized. Add backend/serviceAccountKey.json from Firebase Console."
        )
    return fb_state.db
