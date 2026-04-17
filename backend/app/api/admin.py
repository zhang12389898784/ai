from fastapi import APIRouter, Depends, HTTPException, Query, Request, Header
from typing import List, Optional
from datetime import datetime, timedelta
from bson import ObjectId
import os
from app.models.schemas import (
    UserResponse, UserRole,
    AdminLogResponse, AdminLogAction, AdminLogTargetType,
    DashboardStats, UserTrendResponse, ContentTrendResponse, TrendDataPoint,
    AdminBookResponse, AdminShareResponse, ShareStatusUpdate,
    UserCreate, NotificationType
)
from app.services.user_service import user_service
from app.services.admin_log_service import admin_log_service, AdminLogCreate
from app.services.notification_service import notification_service
from app.api.auth import get_admin_user
from app.core.database import db
from app.core.security import get_password_hash

router = APIRouter()

SUPER_ADMIN_SECRET = os.getenv("SUPER_ADMIN_SECRET", "admin-secret-key-2024")


@router.post("/register-super-admin")
async def register_super_admin(
    user_data: UserCreate,
    x_admin_secret: str = Header(..., alias="X-Admin-Secret")
):
    if x_admin_secret != SUPER_ADMIN_SECRET:
        raise HTTPException(status_code=403, detail="无效的管理员密钥")

    existing_user = db.db.users.find_one({
        "$or": [
            {"username": user_data.username},
            {"email": user_data.email}
        ]
    })

    if existing_user:
        raise HTTPException(status_code=400, detail="用户名或邮箱已存在")

    user_dict = {
        "username": user_data.username,
        "email": user_data.email,
        "password_hash": get_password_hash(user_data.password),
        "role": UserRole.ADMIN,
        "is_active": True,
        "created_at": datetime.utcnow()
    }

    result = db.db.users.insert_one(user_dict)
    user_dict["id"] = str(result.inserted_id)
    if "_id" in user_dict:
        del user_dict["_id"]
    del user_dict["password_hash"]

    return user_dict


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0]
    return request.client.host if request.client else "unknown"


def log_admin_action(
    admin_id: str,
    action: AdminLogAction,
    target_type: AdminLogTargetType,
    target_id: Optional[str] = None,
    details: Optional[str] = None,
    ip_address: Optional[str] = None
):
    try:
        admin_log_service.create_log(AdminLogCreate(
            admin_id=admin_id,
            action=action,
            target_type=target_type,
            target_id=target_id,
            details=details,
            ip_address=ip_address
        ))
    except Exception as e:
        print(f"日志记录失败: {e}")


@router.get("/users", response_model=List[UserResponse])
async def get_all_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_admin_user)
):
    query = {}
    if search:
        query["$or"] = [
            {"username": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]

    users = list(db.db.users.find(query).skip(skip).limit(limit))
    result = []
    for user in users:
        user["id"] = str(user["_id"])
        result.append(user)
    return result


@router.get("/users/count")
async def get_users_count(current_user: dict = Depends(get_admin_user)):
    total = db.db.users.count_documents({})
    active = db.db.users.count_documents({"is_active": True})
    return {"total": total, "active": active}


@router.put("/users/{user_id}/role")
async def update_user_role(
    user_id: str,
    role: UserRole,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    success = user_service.update_user_role(user_id, role)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.USER_UPDATE,
        target_type=AdminLogTargetType.USER,
        target_id=user_id,
        details=f"更新用户角色为 {role.value}",
        ip_address=get_client_ip(request)
    )
    return {"message": "用户角色已更新"}


@router.put("/users/{user_id}/toggle-active")
async def toggle_user_active(
    user_id: str,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    success, new_status = user_service.toggle_user_active(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")

    target_user = db.db.users.find_one({"_id": ObjectId(user_id)})
    if target_user:
        status_text = "已启用" if new_status else "已禁用"
        await notification_service.create_notification(
            user_id=user_id,
            type=NotificationType.USER_DISABLED,
            title=f"账号{status_text}",
            content=f"您的账号因违规已被管理员{status_text}",
            related_id=user_id
        )

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.USER_TOGGLE_ACTIVE,
        target_type=AdminLogTargetType.USER,
        target_id=user_id,
        details="切换用户激活状态",
        ip_address=get_client_ip(request)
    )
    return {"message": "用户状态已更新"}


@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    success = user_service.delete_user(user_id)
    if not success:
        raise HTTPException(status_code=404, detail="用户不存在")

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.USER_DELETE,
        target_type=AdminLogTargetType.USER,
        target_id=user_id,
        details="删除用户",
        ip_address=get_client_ip(request)
    )
    return {"message": "用户已删除"}


@router.get("/stats/dashboard", response_model=DashboardStats)
async def get_dashboard_stats(current_user: dict = Depends(get_admin_user)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)

    total_users = db.db.users.count_documents({})
    active_users = db.db.users.count_documents({"is_active": True})
    today_new_users = db.db.users.count_documents({"created_at": {"$gte": today}})

    total_books = db.db.books.count_documents({})
    total_chapters = db.db.chapters.count_documents({})
    total_shares = db.db.shares.count_documents({})
    today_shares = db.db.shares.count_documents({"created_at": {"$gte": today}})

    total_ai_calls = db.db.conversations.count_documents({})
    today_ai_calls = db.db.conversations.count_documents({"created_at": {"$gte": today}})

    return DashboardStats(
        users={
            "total": total_users,
            "active": active_users,
            "today_new": today_new_users
        },
        content={
            "total_books": total_books,
            "total_chapters": total_chapters,
            "total_shares": total_shares,
            "today_shares": today_shares
        },
        ai={
            "total_calls": total_ai_calls,
            "today_calls": today_ai_calls
        }
    )


@router.get("/stats/users/trend", response_model=UserTrendResponse)
async def get_users_trend(
    days: int = Query(7, ge=1, le=30),
    current_user: dict = Depends(get_admin_user)
):
    data = []
    for i in range(days - 1, -1, -1):
        date = datetime.utcnow() - timedelta(days=i)
        date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        date_end = date_start + timedelta(days=1)

        count = db.db.users.count_documents({
            "created_at": {"$gte": date_start, "$lt": date_end}
        })
        data.append(TrendDataPoint(
            date=date_start.strftime("%Y-%m-%d"),
            count=count
        ))

    return UserTrendResponse(data=data)


@router.get("/stats/content/trend", response_model=ContentTrendResponse)
async def get_content_trend(
    days: int = Query(7, ge=1, le=30),
    current_user: dict = Depends(get_admin_user)
):
    books_data = []
    chapters_data = []
    shares_data = []

    for i in range(days - 1, -1, -1):
        date = datetime.utcnow() - timedelta(days=i)
        date_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
        date_end = date_start + timedelta(days=1)

        books_count = db.db.books.count_documents({
            "created_at": {"$gte": date_start, "$lt": date_end}
        })
        chapters_count = db.db.chapters.count_documents({
            "created_at": {"$gte": date_start, "$lt": date_end}
        })
        shares_count = db.db.shares.count_documents({
            "created_at": {"$gte": date_start, "$lt": date_end}
        })

        date_str = date_start.strftime("%Y-%m-%d")
        books_data.append(TrendDataPoint(date=date_str, count=books_count))
        chapters_data.append(TrendDataPoint(date=date_str, count=chapters_count))
        shares_data.append(TrendDataPoint(date=date_str, count=shares_count))

    return ContentTrendResponse(
        books=books_data,
        chapters=chapters_data,
        shares=shares_data
    )


@router.get("/books", response_model=List[AdminBookResponse])
async def get_all_books(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    current_user: dict = Depends(get_admin_user)
):
    query = {}
    if search:
        query["title"] = {"$regex": search, "$options": "i"}

    books = list(db.db.books.find(query).sort("created_at", -1).skip(skip).limit(limit))

    user_ids = list(set(book.get("user_id") for book in books if book.get("user_id")))
    user_map = {}
    if user_ids:
        users = db.db.users.find({"_id": {"$in": [ObjectId(uid) for uid in user_ids]}})
        user_map = {str(user["_id"]): user.get("username") for user in users}

    result = []
    for book in books:
        chapter_count = db.db.chapters.count_documents({"book_id": str(book["_id"])})
        result.append(AdminBookResponse(
            id=str(book["_id"]),
            title=book.get("title", ""),
            description=book.get("description"),
            user_id=book.get("user_id", ""),
            username=user_map.get(book.get("user_id")),
            chapter_count=chapter_count,
            created_at=book.get("created_at", datetime.utcnow()),
            updated_at=book.get("updated_at", datetime.utcnow())
        ))

    return result


@router.get("/books/count")
async def get_books_count(current_user: dict = Depends(get_admin_user)):
    total = db.db.books.count_documents({})
    return {"total": total}


@router.get("/books/{book_id}", response_model=AdminBookResponse)
async def get_book_detail(
    book_id: str,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    book = db.db.books.find_one({"_id": ObjectId(book_id)})
    if not book:
        raise HTTPException(status_code=404, detail="书籍不存在")

    user = db.db.users.find_one({"_id": ObjectId(book.get("user_id"))})
    chapter_count = db.db.chapters.count_documents({"book_id": book_id})

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.BOOK_VIEW,
        target_type=AdminLogTargetType.BOOK,
        target_id=book_id,
        details=f"查看书籍: {book.get('title')}",
        ip_address=get_client_ip(request)
    )

    return AdminBookResponse(
        id=str(book["_id"]),
        title=book.get("title", ""),
        description=book.get("description"),
        user_id=book.get("user_id", ""),
        username=user.get("username") if user else None,
        chapter_count=chapter_count,
        created_at=book.get("created_at", datetime.utcnow()),
        updated_at=book.get("updated_at", datetime.utcnow())
    )


@router.delete("/books/{book_id}")
async def delete_book(
    book_id: str,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    book = db.db.books.find_one({"_id": ObjectId(book_id)})
    if not book:
        raise HTTPException(status_code=404, detail="书籍不存在")

    db.db.chapters.delete_many({"book_id": book_id})
    db.db.shares.delete_many({"book_id": book_id})
    db.db.books.delete_one({"_id": ObjectId(book_id)})

    await notification_service.create_notification(
        user_id=book.get("user_id"),
        type=NotificationType.BOOK_DELETED,
        title="作品被删除",
        content=f"您的作品《{book.get('title', '')}》因违规已被管理员删除",
        related_id=book_id
    )

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.BOOK_DELETE,
        target_type=AdminLogTargetType.BOOK,
        target_id=book_id,
        details=f"删除书籍: {book.get('title')}",
        ip_address=get_client_ip(request)
    )

    return {"message": "书籍已删除"}


@router.get("/shares", response_model=List[AdminShareResponse])
async def get_all_shares(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = Query(None),
    current_user: dict = Depends(get_admin_user)
):
    query = {}
    if status and status != "all":
        query["status"] = status

    shares = list(db.db.shares.find(query).sort("created_at", -1).skip(skip).limit(limit))

    user_ids = list(set(share.get("user_id") for share in shares if share.get("user_id")))
    user_map = {}
    if user_ids:
        users = db.db.users.find({"_id": {"$in": [ObjectId(uid) for uid in user_ids]}})
        user_map = {str(user["_id"]): user.get("username") for user in users}

    result = []
    for share in shares:
        result.append(AdminShareResponse(
            id=str(share["_id"]),
            book_id=share.get("book_id", ""),
            book_title=share.get("book_title", ""),
            user_id=share.get("user_id", ""),
            username=user_map.get(share.get("user_id")),
            status=share.get("status", "pending"),
            created_at=share.get("created_at", datetime.utcnow()),
            description=share.get("description","")
        ))

    return result


@router.get("/shares/count")
async def get_shares_count(current_user: dict = Depends(get_admin_user)):
    total = db.db.shares.count_documents({})
    pending = db.db.shares.count_documents({"status": "pending"})
    approved = db.db.shares.count_documents({"status": "approved"})
    rejected = db.db.shares.count_documents({"status": "rejected"})
    return {"total": total, "pending": pending, "approved": approved, "rejected": rejected}


@router.put("/shares/{share_id}/status")
async def update_share_status(
    share_id: str,
    status_update: ShareStatusUpdate,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    share = db.db.shares.find_one({"_id": ObjectId(share_id)})
    if not share:
        raise HTTPException(status_code=404, detail="分享不存在")

    db.db.shares.update_one(
        {"_id": ObjectId(share_id)},
        {"$set": {"status": status_update.status, "updated_at": datetime.utcnow()}}
    )

    if status_update.status == "approved":
        notification_type = NotificationType.SHARE_APPROVED
        title = "分享审核通过"
        content = f"您的分享《{share.get('book_title', '')}》已通过审核"
    else:
        notification_type = NotificationType.SHARE_REJECTED
        title = "分享审核未通过"
        content = f"您的分享《{share.get('book_title', '')}》未通过审核"

    await notification_service.create_notification(
        user_id=share.get("user_id"),
        type=notification_type,
        title=title,
        content=content,
        related_id=share_id
    )

    action = AdminLogAction.SHARE_APPROVE if status_update.status == "approved" else AdminLogAction.SHARE_REJECT
    log_admin_action(
        admin_id=current_user["id"],
        action=action,
        target_type=AdminLogTargetType.SHARE,
        target_id=share_id,
        details=f"更新分享状态为: {status_update.status}",
        ip_address=get_client_ip(request)
    )

    return {"message": "分享状态已更新"}


@router.delete("/shares/{share_id}")
async def delete_share(
    share_id: str,
    request: Request,
    current_user: dict = Depends(get_admin_user)
):
    share = db.db.shares.find_one({"_id": ObjectId(share_id)})
    if not share:
        raise HTTPException(status_code=404, detail="分享不存在")

    db.db.share_likes.delete_many({"share_id": share_id})
    db.db.shares.delete_one({"_id": ObjectId(share_id)})

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.SHARE_DELETE,
        target_type=AdminLogTargetType.SHARE,
        target_id=share_id,
        details=f"删除分享: {share.get('book_title')}",
        ip_address=get_client_ip(request)
    )

    return {"message": "分享已删除"}


@router.get("/logs", response_model=List[AdminLogResponse])
async def get_admin_logs(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    action: Optional[AdminLogAction] = Query(None),
    target_type: Optional[AdminLogTargetType] = Query(None),
    current_user: dict = Depends(get_admin_user)
):
    logs = admin_log_service.get_logs(
        skip=skip,
        limit=limit,
        action=action,
        target_type=target_type
    )

    return [AdminLogResponse(
        id=log.get("id"),
        admin_id=log.get("admin_id"),
        admin_username=log.get("admin_username"),
        action=log.get("action"),
        target_type=log.get("target_type"),
        target_id=log.get("target_id"),
        details=log.get("details"),
        ip_address=log.get("ip_address"),
        created_at=log.get("created_at")
    ) for log in logs]


@router.get("/logs/count")
async def get_logs_count(
    action: Optional[AdminLogAction] = Query(None),
    target_type: Optional[AdminLogTargetType] = Query(None),
    current_user: dict = Depends(get_admin_user)
):
    count = admin_log_service.get_log_count(action=action, target_type=target_type)
    return {"count": count}


@router.post("/announcements")
async def create_system_announcement(
    title: str = Query(..., min_length=1, max_length=200),
    content: str = Query(..., min_length=1, max_length=1000),
    current_user: dict = Depends(get_admin_user),
    request: Request = None
):
    await notification_service.create_notification(
        user_id=None,
        type=NotificationType.SYSTEM_ANNOUNCEMENT,
        title=title,
        content=content
    )

    log_admin_action(
        admin_id=current_user["id"],
        action=AdminLogAction.SYSTEM_CONFIG,
        target_type=AdminLogTargetType.SYSTEM,
        target_id=None,
        details=f"发布系统公告: {title}",
        ip_address=get_client_ip(request) if request else "unknown"
    )

    return {"message": "公告已发布"}
