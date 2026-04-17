from fastapi import APIRouter, Request, Depends, HTTPException
from app.models.schemas import ShareCreate, ShareResponse, ShareLikeCreate, ShareLikeResponse
from app.services.share_service import share_service
from app.core.security import decode_access_token
from typing import Optional
import re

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
        
        from app.services.user_service import user_service
        user = user_service.get_user_by_username(username)
        return user
    except Exception:
        return None


@router.post("", response_model=ShareResponse)
async def create_share(
    share_data: ShareCreate,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")
    return await share_service.create_share(current_user["id"], share_data)


@router.get("/shares-list", response_model=list[ShareResponse])
async def get_shares(
    skip: int = 0,
    limit: int = 20,
    sort_by: Optional[str] = "created_at",
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    user_id = current_user["id"] if (current_user and "id" in current_user) else None
    return await share_service.get_shares(skip=skip, limit=limit, sort_by=sort_by, user_id=user_id)


@router.get("/user/{user_id}", response_model=list[ShareResponse])
async def get_user_shares(
    user_id: str,
    skip: int = 0,
    limit: int = 50,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    current_user_id = current_user["id"] if (current_user and "id" in current_user) else None
    return await share_service.get_user_shares(user_id, skip=skip, limit=limit, current_user_id=current_user_id)


@router.get("/{share_id:path}", response_model=ShareResponse)
async def get_share(
    share_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not re.match(r'^[a-fA-F0-9]{24}$', share_id):
        raise HTTPException(status_code=404, detail="Share not found")
    
    user_id = current_user["id"] if (current_user and "id" in current_user) else None
    share = await share_service.get_share(share_id, user_id)
    if not share:
        raise HTTPException(status_code=404, detail="Share not found")
    return share


@router.get("/{share_id:path}/liked", response_model=dict)
async def check_liked(
    share_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not current_user:
        return {"is_liked": False}
    if not re.match(r'^[a-fA-F0-9]{24}$', share_id):
        raise HTTPException(status_code=404, detail="Share not found")
    is_liked = await share_service.check_liked(share_id, current_user["id"])
    return {"is_liked": is_liked}


@router.post("/{share_id:path}/like", response_model=dict)
async def like_share(
    share_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")
    if not re.match(r'^[a-fA-F0-9]{24}$', share_id):
        raise HTTPException(status_code=400, detail="Invalid share ID")
    success = await share_service.add_like(share_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=400, detail="Already liked or share not found")
    like_count = await share_service.get_share_likes_count(share_id)
    return {"message": "Liked successfully", "like_count": like_count}


@router.delete("/{share_id:path}/like", response_model=dict)
async def unlike_share(
    share_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")
    if not re.match(r'^[a-fA-F0-9]{24}$', share_id):
        raise HTTPException(status_code=404, detail="Share not found")
    success = await share_service.remove_like(share_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=400, detail="Not liked yet or share not found")
    like_count = await share_service.get_share_likes_count(share_id)
    return {"message": "Unliked successfully", "like_count": like_count}


@router.delete("/{share_id:path}")
async def delete_share(
    share_id: str,
    current_user: Optional[dict] = Depends(get_current_user_optional)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")
    if not re.match(r'^[a-fA-F0-9]{24}$', share_id):
        raise HTTPException(status_code=404, detail="Share not found")
    success = await share_service.delete_share(share_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="Share not found or not authorized")
    return {"message": "Share deleted successfully"}
