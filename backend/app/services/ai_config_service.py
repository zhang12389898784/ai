from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import AIConfigCreate, AIConfigUpdate, AIModel, AIStyle


class AIConfigService:
    @property
    def collection(self):
        return db.db.ai_configs
    
    def create_config(self, user_id: str, config_data: AIConfigCreate) -> dict:
        config_dict = {
            "user_id": user_id,
            "name": config_data.name,
            "description": config_data.description,
            "ai_model": config_data.ai_model.value,
            "temperature": config_data.temperature,
            "max_tokens": config_data.max_tokens,
            "top_p": config_data.top_p,
            "style": config_data.style.value if config_data.style else None,
            "is_default": config_data.is_default,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        if config_data.is_default:
            self.collection.update_many(
                {"user_id": user_id, "is_default": True},
                {"$set": {"is_default": False}}
            )
        
        result = self.collection.insert_one(config_dict)
        config_dict["_id"] = str(result.inserted_id)
        config_dict["id"] = str(result.inserted_id)
        return config_dict
    
    def get_config(self, config_id: str, user_id: str) -> Optional[dict]:
        try:
            config = self.collection.find_one({
                "_id": ObjectId(config_id),
                "user_id": user_id
            })
            if config:
                config["id"] = str(config["_id"])
            return config
        except:
            pass
        return None
    
    def get_user_configs(self, user_id: str, skip: int = 0, limit: int = 20) -> List[dict]:
        cursor = self.collection.find({"user_id": user_id}).sort("updated_at", -1).skip(skip).limit(limit)
        configs = []
        for config in cursor:
            config["id"] = str(config["_id"])
            configs.append(config)
        return configs
    
    def get_default_config(self, user_id: str) -> Optional[dict]:
        config = self.collection.find_one({
            "user_id": user_id,
            "is_default": True
        })
        if config:
            config["id"] = str(config["_id"])
        return config
    
    def update_config(self, config_id: str, user_id: str, config_data: AIConfigUpdate) -> Optional[dict]:
        try:
            update_dict = {"updated_at": datetime.utcnow()}
            
            if config_data.name is not None:
                update_dict["name"] = config_data.name
            if config_data.description is not None:
                update_dict["description"] = config_data.description
            if config_data.ai_model is not None:
                update_dict["ai_model"] = config_data.ai_model.value
            if config_data.temperature is not None:
                update_dict["temperature"] = config_data.temperature
            if config_data.max_tokens is not None:
                update_dict["max_tokens"] = config_data.max_tokens
            if config_data.top_p is not None:
                update_dict["top_p"] = config_data.top_p
            if config_data.style is not None:
                update_dict["style"] = config_data.style.value
            if config_data.is_default is not None:
                update_dict["is_default"] = config_data.is_default
                if config_data.is_default:
                    self.collection.update_many(
                        {"user_id": user_id, "_id": {"$ne": ObjectId(config_id)}, "is_default": True},
                        {"$set": {"is_default": False}}
                    )
            
            result = self.collection.update_one(
                {"_id": ObjectId(config_id), "user_id": user_id},
                {"$set": update_dict}
            )
            
            if result.modified_count > 0:
                return self.get_config(config_id, user_id)
        except:
            pass
        return None
    
    def delete_config(self, config_id: str, user_id: str) -> bool:
        try:
            result = self.collection.delete_one({
                "_id": ObjectId(config_id),
                "user_id": user_id
            })
            return result.deleted_count > 0
        except:
            return False
    
    def set_default_config(self, config_id: str, user_id: str) -> bool:
        try:
            self.collection.update_many(
                {"user_id": user_id, "is_default": True},
                {"$set": {"is_default": False}}
            )
            
            result = self.collection.update_one(
                {"_id": ObjectId(config_id), "user_id": user_id},
                {"$set": {"is_default": True, "updated_at": datetime.utcnow()}}
            )
            return result.modified_count > 0
        except:
            return False


ai_config_service = AIConfigService()