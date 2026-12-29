from typing import Optional
from fastapi import APIRouter, Depends
from database.connection import get_database
from models.user import UserPreferences
from services.auth_service import get_current_user_claims, get_current_user_id

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get("/me")
async def get_me(claims: Optional[dict] = Depends(get_current_user_claims)):
    if not claims:
        return {
            "id": "guest",
            "name": "Ashish",
            "email": None,
            "avatar": None,
            "is_guest": True,
        }
    return {
        "id": claims.get("uid"),
        "name": claims.get("name") or (claims.get("email") or "Listener").split("@")[0],
        "email": claims.get("email"),
        "avatar": claims.get("picture"),
        "is_guest": False,
    }


@router.get("/preferences")
async def get_preferences(user_id: str = Depends(get_current_user_id)):
    try:
        db = get_database()
        snap = db.collection("users").document(user_id).collection("meta").document("preferences").get()
        if snap.exists:
            return snap.to_dict() or UserPreferences().model_dump()
    except Exception:
        pass
    return UserPreferences().model_dump()


@router.put("/preferences")
async def update_preferences(
    body: UserPreferences,
    user_id: str = Depends(get_current_user_id),
):
    data = body.model_dump()
    db = get_database()
    db.collection("users").document(user_id).collection("meta").document("preferences").set(data)
    return data
