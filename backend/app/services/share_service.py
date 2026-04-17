from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.models.schemas import ShareCreate, ShareResponse, ShareLikeCreate, ShareLikeResponse, BookResponse
from app.core.database import db
from app.services.book_service import book_service
from app.services.user_settings_service import user_settings_service


class ShareService:
    async def _check_user_books_visible(self, user_id: str) -> bool:
        privacy = await user_settings_service.get_privacy_settings(user_id)
        return privacy.books_visible

    async def create_share(self, user_id: str, share_data: ShareCreate) -> ShareResponse:
        share = {
            "book_id": share_data.book_id,
            "description": share_data.description,
            "user_id": user_id,
            "like_count": 0,
            "status": "pending",
            "created_at": datetime.utcnow()
        }
        result = db.db.shares.insert_one(share)
        share["id"] = str(result.inserted_id)
        
        book = await book_service.get_book_public(share_data.book_id)
        book_title = book.title if book else "未知书籍"
        
        return ShareResponse(
            id=share["id"],
            book_id=share["book_id"],
            book_title=book_title,
            description=share.get("description"),
            user_id=share["user_id"],
            like_count=share["like_count"],
            created_at=share["created_at"]
        )

    async def get_shares(self, skip: int = 0, limit: int = 20, sort_by: str = "created_at", user_id: Optional[str] = None) -> List[ShareResponse]:
        sort_field = "created_at" if sort_by == "created_at" else "like_count"
        sort_order = -1 if sort_by == "created_at" else -1

        shares = list(db.db.shares.find({"status": "approved"})
                     .sort(sort_field, sort_order))
        
        book_ids = [share["book_id"] for share in shares]
        books = await book_service.get_books_by_ids(book_ids)
        books_map = {book.id: book for book in books}
        
        user_visibility_cache = {}
        
        shares_with_likes = []
        for share in shares:
            share_user_id = share["user_id"]
            
            if share_user_id not in user_visibility_cache:
                user_visibility_cache[share_user_id] = await self._check_user_books_visible(share_user_id)
            
            if not user_visibility_cache[share_user_id]:
                continue
            
            is_liked: Optional[bool] = None
            if user_id:
                like = db.db.shares_likes.find_one({
                    "share_id": str(share["_id"]),
                    "user_id": user_id
                })
                is_liked = like is not None
            
            share_response = ShareResponse(
                id=str(share["_id"]),
                book_id=share["book_id"],
                book_title=books_map.get(share["book_id"], BookResponse(id=share["book_id"], title="未知书籍", description=None, user_id="", created_at=datetime.utcnow(), updated_at=datetime.utcnow())).title,
                description=share.get("description"),
                user_id=share["user_id"],
                like_count=share.get("like_count", 0),
                created_at=share["created_at"],
                is_liked=is_liked
            )
            
            shares_with_likes.append(share_response)
            
            if len(shares_with_likes) >= limit:
                break
        
        return shares_with_likes[skip:skip+limit]

    async def get_user_shares(self, user_id: str, skip: int = 0, limit: int = 50, current_user_id: Optional[str] = None) -> List[ShareResponse]:
        if current_user_id != user_id:
            books_visible = await self._check_user_books_visible(user_id)
            if not books_visible:
                return []
        
        shares = list(db.db.shares.find({"user_id": user_id})
                     .skip(skip).limit(limit).sort("created_at", -1))
        
        book_ids = [share["book_id"] for share in shares]
        books = await book_service.get_books_by_ids(book_ids)
        books_map = {book.id: book for book in books}
        
        shares_with_likes = []
        for share in shares:
            is_liked: Optional[bool] = None
            if current_user_id:
                like = db.db.shares_likes.find_one({
                    "share_id": str(share["_id"]),
                    "user_id": current_user_id
                })
                is_liked = like is not None
            
            share_response = ShareResponse(
                id=str(share["_id"]),
                book_id=share["book_id"],
                book_title=books_map.get(share["book_id"], BookResponse(id=share["book_id"], title="未知书籍", description=None, user_id="", created_at=datetime.utcnow(), updated_at=datetime.utcnow())).title,
                description=share.get("description"),
                user_id=share["user_id"],
                like_count=share.get("like_count", 0),
                created_at=share["created_at"],
                is_liked=is_liked
            )
            
            shares_with_likes.append(share_response)
        
        return shares_with_likes

    async def get_share(self, share_id: str, user_id: Optional[str] = None) -> Optional[ShareResponse]:
        share = db.db.shares.find_one({"_id": ObjectId(share_id), "status": "approved"})
        if not share:
            return None
        
        book = await book_service.get_book_public(share["book_id"])
        book_title = book.title if book else "未知书籍"
        
        is_liked: Optional[bool] = None
        if user_id:
            like = db.db.shares_likes.find_one({
                "share_id": share_id,
                "user_id": user_id
            })
            is_liked = like is not None
        
        return ShareResponse(
            id=str(share["_id"]),
            book_id=share["book_id"],
            book_title=book_title,
            description=share.get("description"),
            user_id=share["user_id"],
            like_count=share.get("like_count", 0),
            created_at=share["created_at"],
            is_liked=is_liked
        )

    async def delete_share(self, share_id: str, user_id: str) -> bool:
        result = db.db.shares.delete_one({"_id": ObjectId(share_id), "user_id": user_id})
        return result.deleted_count > 0

    async def add_like(self, share_id: str, user_id: str) -> bool:
        share = db.db.shares.find_one({"_id": ObjectId(share_id)})
        if not share:
            return False
        
        like = db.db.shares_likes.find_one({
            "share_id": share_id,
            "user_id": user_id
        })
        
        if like:
            return False
        
        db.db.shares_likes.insert_one({
            "share_id": share_id,
            "user_id": user_id,
            "created_at": datetime.utcnow()
        })
        
        db.db.shares.update_one(
            {"_id": ObjectId(share_id)},
            {"$inc": {"like_count": 1}}
        )
        
        return True

    async def remove_like(self, share_id: str, user_id: str) -> bool:
        share = db.db.shares.find_one({"_id": ObjectId(share_id)})
        if not share:
            return False
        
        result = db.db.shares_likes.delete_one({
            "share_id": share_id,
            "user_id": user_id
        })
        
        if result.deleted_count > 0:
            db.db.shares.update_one(
                {"_id": ObjectId(share_id)},
                {"$inc": {"like_count": -1}}
            )
            return True
        
        return False

    async def check_like(self, share_id: str, user_id: str) -> bool:
        like = db.db.shares_likes.find_one({
            "share_id": share_id,
            "user_id": user_id
        })
        return like is not None

    async def get_share_likes_count(self, share_id: str) -> int:
        share = db.db.shares.find_one({"_id": ObjectId(share_id)})
        return share.get("like_count", 0) if share else 0


share_service = ShareService()
