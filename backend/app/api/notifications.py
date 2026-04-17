from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from app.models.schemas import NotificationResponse, CreateNotificationRequest, NotificationType
from app.services.notification_service import notification_service
from app.api.auth import get_current_user
from app.core.security import decode_access_token
from fastapi import Request

router = APIRouter()


def get_user_from_token(request: Request) -> Optional[dict]:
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


@router.get("", response_model=List[NotificationResponse])
async def get_my_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    unread_only: bool = Query(False),
    current_user: dict = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")

    notifications = notification_service.get_notifications(
        user_id=current_user["id"],
        skip=skip,
        limit=limit,
        unread_only=unread_only
    )
    return notifications


@router.get("/count")
async def get_notification_count(
    unread_only: bool = Query(False),
    current_user: dict = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")

    count = notification_service.get_notification_count(
        user_id=current_user["id"],
        unread_only=unread_only
    )
    return {"count": count}


@router.put("/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")

    success = notification_service.mark_as_read(notification_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="通知不存在或无权操作")
    return {"message": "已标记为已读"}


@router.put("/read-all")
async def mark_all_notifications_read(
    current_user: dict = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")

    count = notification_service.mark_all_as_read(current_user["id"])
    return {"message": f"已标记 {count} 条通知为已读"}


@router.delete("/{notification_id}")
async def delete_notification(
    notification_id: str,
    current_user: dict = Depends(get_current_user)
):
    if not current_user:
        raise HTTPException(status_code=401, detail="未授权")

    success = notification_service.delete_notification(notification_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="通知不存在或无权删除")
    return {"message": "通知已删除"}


@router.get("/announcements", response_model=List[NotificationResponse])
async def get_system_announcements(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=50)
):
    notifications = notification_service.get_system_announcements(skip=skip, limit=limit)
    return notifications