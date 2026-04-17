from fastapi import APIRouter, Request, HTTPException
from app.services.user_service import user_service
from app.services.user_settings_service import user_settings_service
from app.services.share_service import share_service
from app.core.security import decode_access_token
from typing import Optional


router = APIRouter()


async def get_current_user_optional(request: Request) -> Optional[dict]:
    authorization = request.headers.get("Authorization")
    if not authorization:
        return None
    
    try:
        if not authorization.startswith("Bearer "):
            return None
        token = authorization.replace("Bearer ", "")
        payload = decode_access_token(token)
        if not payload:
            return None
        
        username = payload.get("sub")
        if not username:
            return None
        
        user = user_service.get_user_by_username(username)
        return user
    except Exception:
        return None


@router.get("/users/{user_id}/public")
async def get_user_public_info(
    user_id: str,
    request: Request
):
    user = user_service.get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    current_user = await get_current_user_optional(request)
    current_user_id = current_user["id"] if current_user else None
    
    privacy = await user_settings_service.get_privacy_settings(user_id)
    
    if privacy.profile_visible or current_user_id == user_id:
        return {
            "id": user["id"],
            "username": user["username"],
            "created_at": user.get("created_at"),
            "is_owner": current_user_id == user_id
        }
    else:
        anonymous_id = user_id[-6:].upper()
        return {
            "id": user["id"],
            "username": f"匿名用户{anonymous_id}",
            "created_at": None,
            "is_owner": False,
            "is_anonymous": True
        }


@router.get("/users/{user_id}/shares")
async def get_user_public_shares(
    user_id: str,
    request: Request,
    skip: int = 0,
    limit: int = 20
):
    current_user = await get_current_user_optional(request)
    current_user_id = current_user["id"] if current_user else None
    
    shares = await share_service.get_user_shares(
        user_id, 
        skip=skip, 
        limit=limit, 
        current_user_id=current_user_id
    )
    
    return shares
