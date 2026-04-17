from datetime import datetime, timedelta
from typing import List, Optional
from app.core.database import db
from app.models.schemas import AdminLogCreate, AdminLogAction, AdminLogTargetType


class AdminLogService:
    def __init__(self):
        self.collection_name = "admin_logs"
    
    def create_log(self, log_data: AdminLogCreate) -> dict:
        log_dict = log_data.model_dump()
        log_dict["created_at"] = datetime.utcnow()
        
        result = db.db[self.collection_name].insert_one(log_dict)
        log_dict["id"] = str(result.inserted_id)
        return log_dict
    
    def get_logs(
        self,
        skip: int = 0,
        limit: int = 50,
        action: Optional[AdminLogAction] = None,
        target_type: Optional[AdminLogTargetType] = None,
        admin_id: Optional[str] = None
    ) -> List[dict]:
        query = {}
        
        if action:
            query["action"] = action.value
        if target_type:
            query["target_type"] = target_type.value
        if admin_id:
            query["admin_id"] = admin_id
        
        logs = list(
            db.db[self.collection_name]
            .find(query)
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )
        
        admin_ids = list(set(log.get("admin_id") for log in logs if log.get("admin_id")))
        admin_map = {}
        if admin_ids:
            admins = db.db.users.find({"_id": {"$in": admin_ids}})
            admin_map = {str(admin["_id"]): admin.get("username") for admin in admins}
        
        result = []
        for log in logs:
            log["id"] = str(log["_id"])
            log["admin_username"] = admin_map.get(log.get("admin_id"))
            result.append(log)
        
        return result
    
    def get_log_count(
        self,
        action: Optional[AdminLogAction] = None,
        target_type: Optional[AdminLogTargetType] = None
    ) -> int:
        query = {}
        if action:
            query["action"] = action.value
        if target_type:
            query["target_type"] = target_type.value
        return db.db[self.collection_name].count_documents(query)


admin_log_service = AdminLogService()
