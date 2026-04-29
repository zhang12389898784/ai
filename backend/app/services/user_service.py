from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.core.security import get_password_hash, verify_password
from app.models.schemas import UserCreate, UserRole


class UserService:
    @property
    def collection(self):
        return db.db.users
    
    def create_user(self, user_data: UserCreate) -> dict:
        existing_user = self.collection.find_one({
            "$or": [
                {"username": user_data.username},
                {"email": user_data.email}
            ]
        })
        
        if existing_user:
            raise ValueError("用户名或邮箱已存在")
        
        user_dict = {
            "username": user_data.username,
            "email": user_data.email,
            "password_hash": get_password_hash(user_data.password),
            "role": UserRole.USER,
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(user_dict)
        user_dict["_id"] = str(result.inserted_id)
        user_dict["id"] = str(result.inserted_id)
        
        del user_dict["password_hash"]
        return user_dict
    
    def authenticate_user(self, username: str, password: str) -> Optional[dict]:
        user = self.collection.find_one({"username": username})
        
        if not user or not verify_password(password, user["password_hash"]):
            return None
        
        user["id"] = str(user["_id"])
        del user["password_hash"]
        return user
    
    def get_user_by_id(self, user_id: str) -> Optional[dict]:
        try:
            user = self.collection.find_one({"_id": ObjectId(user_id)})
            if user:
                user["id"] = str(user["_id"])
                del user["password_hash"]
                return user
        except:
            pass
        return None
    
    def get_user_by_username(self, username: str) -> Optional[dict]:
        user = self.collection.find_one({"username": username})
        if user:
            user["id"] = str(user["_id"])
            del user["password_hash"]
            return user
        return None
    
    def get_all_users(self, skip: int = 0, limit: int = 100) -> List[dict]:
        cursor = self.collection.find().skip(skip).limit(limit)
        users = []
        for user in cursor:
            user["id"] = str(user["_id"])
            del user["password_hash"]
            users.append(user)
        return users
    
    def search_users(self, keyword: str, current_user_id: str, skip: int = 0, limit: int = 20) -> List[dict]:
        query = {
            "$and": [
                {"_id": {"$ne": ObjectId(current_user_id)}},
                {
                    "$or": [
                        {"username": {"$regex": keyword, "$options": "i"}},
                        {"email": {"$regex": keyword, "$options": "i"}}
                    ]
                }
            ]
        }
        
        cursor = self.collection.find(query).skip(skip).limit(limit)
        users = []
        for user in cursor:
            user["id"] = str(user["_id"])
            del user["password_hash"]
            users.append(user)
        return users
    
    def update_user_role(self, user_id: str, role: UserRole) -> bool:
        try:
            result = self.collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": {"role": role}}
            )
            return result.modified_count > 0
        except:
            return False
    
    def toggle_user_active(self, user_id: str) -> tuple[bool, bool]:
        try:
            user = self.collection.find_one({"_id": ObjectId(user_id)})
            if user:
                new_status = not user.get("is_active", True)
                result = self.collection.update_one(
                    {"_id": ObjectId(user_id)},
                    {"$set": {"is_active": new_status}}
                )
                return result.modified_count > 0, new_status
        except:
            pass
        return False, False
    
    def delete_user(self, user_id: str) -> bool:
        try:
            result = self.collection.delete_one({"_id": ObjectId(user_id)})
            return result.deleted_count > 0
        except:
            return False

    def reset_password_by_identity(self, username: str, email: str, new_password: str) -> bool:
        user = self.collection.find_one({"username": username, "email": email})
        if not user:
            return False

        result = self.collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"password_hash": get_password_hash(new_password)}}
        )
        return result.modified_count > 0


user_service = UserService()
