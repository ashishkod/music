from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth as fb_auth
from database.connection import fb_state

security_scheme = HTTPBearer(auto_error=False)


def verify_firebase_token(token: str) -> dict:
    """Verify a Firebase ID token and return its decoded claims."""
    if fb_state.app is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Firebase Auth is not configured on the backend.",
        )
    try:
        return fb_auth.verify_id_token(token)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired Firebase authentication token",
        )


async def get_current_user_id(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
) -> str:
    """Return authenticated Firebase UID or 'guest' when in guest mode."""
    if credentials is None or not credentials.credentials:
        return "guest"
    decoded = verify_firebase_token(credentials.credentials)
    return str(decoded.get("uid") or "guest")


async def get_current_user_claims(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme),
) -> Optional[dict]:
    """Return decoded Firebase token claims if authenticated, else None."""
    if credentials is None or not credentials.credentials:
        return None
    return verify_firebase_token(credentials.credentials)
