from datetime import datetime
from typing import List, Optional
from app.core.database import db
from app.models.schemas import NotificationType, CreateNotificationRequest, Notification


class NotificationService:
    def __init__(self):
        self.collection_name = "notifications"

    async def create_notification(
        self,
        user_id: Optional[str],
        type: NotificationType,
        title: str,
        content: str,
        related_id: Optional[str] = None
    ) -> dict:
        notification_doc = {
            "user_id": user_id,
            "type": type.value,
            "title": title,
            "content": content,
            "is_read": False,
            "related_id": related_id,
            "created_at": datetime.utcnow()
        }

        result = db.db[self.collection_name].insert_one(notification_doc)
        notification_doc["id"] = str(result.inserted_id)
        notification_doc["type"] = type
        return notification_doc

    def get_notifications(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 50,
        unread_only: bool = False
    ) -> List[dict]:
        query = {
            "$or": [
                {"user_id": user_id},
                {"user_id": None}
            ]
        }

        if unread_only:
            query["is_read"] = False

        notifications = list(
            db.db[self.collection_name]
            .find(query)
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )

        result = []
        for notif in notifications:
            notif["id"] = str(notif["_id"])
            if isinstance(notif.get("type"), str):
                notif["type"] = NotificationType(notif["type"])
            result.append(notif)

        return result

    def get_notification_count(self, user_id: str, unread_only: bool = False) -> int:
        query = {
            "$or": [
                {"user_id": user_id},
                {"user_id": None}
            ]
        }

        if unread_only:
            query["is_read"] = False

        return db.db[self.collection_name].count_documents(query)

    def mark_as_read(self, notification_id: str, user_id: str) -> bool:
        result = db.db[self.collection_name].update_one(
            {"_id": notification_id, "user_id": user_id},
            {"$set": {"is_read": True}}
        )
        return result.modified_count > 0

    def mark_all_as_read(self, user_id: str) -> int:
        result = db.db[self.collection_name].update_many(
            {"user_id": user_id, "is_read": False},
            {"$set": {"is_read": True}}
        )
        return result.modified_count

    def delete_notification(self, notification_id: str, user_id: str) -> bool:
        result = db.db[self.collection_name].delete_one(
            {"_id": notification_id, "user_id": user_id}
        )
        return result.deleted_count > 0

    def get_system_announcements(
        self,
        skip: int = 0,
        limit: int = 20
    ) -> List[dict]:
        notifications = list(
            db.db[self.collection_name]
            .find({"user_id": None, "type": NotificationType.SYSTEM_ANNOUNCEMENT.value})
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )

        result = []
        for notif in notifications:
            notif["id"] = str(notif["_id"])
            if isinstance(notif.get("type"), str):
                notif["type"] = NotificationType(notif["type"])
            result.append(notif)

        return result


notification_service = NotificationService()