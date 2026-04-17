from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import UserSettingsBase, UserSettingsUpdate, WritingStyleSettings, PrivacySettings


class UserSettingsService:
    def __init__(self):
        self.collection_name = "user_settings"
    
    async def get_user_settings(self, user_id: str) -> Optional[dict]:
        settings = db.db[self.collection_name].find_one({"user_id": user_id})
        return settings
    
    async def create_or_update_user_settings(
        self, 
        user_id: str, 
        settings_data: UserSettingsUpdate
    ) -> dict:
        existing = await self.get_user_settings(user_id)
        
        if existing:
            update_data = {"updated_at": datetime.utcnow()}
            
            if settings_data.writing_style:
                update_data["writing_style"] = settings_data.writing_style.model_dump()
            if settings_data.privacy:
                update_data["privacy"] = settings_data.privacy.model_dump()
            
            if "created_at" not in existing:
                update_data["created_at"] = datetime.utcnow()
            
            db.db[self.collection_name].update_one(
                {"user_id": user_id},
                {"$set": update_data}
            )
            
            return await self.get_user_settings(user_id)
        else:
            default_settings = UserSettingsBase()
            
            new_settings = {
                "user_id": user_id,
                "writing_style": (settings_data.writing_style or default_settings.writing_style).model_dump(),
                "privacy": (settings_data.privacy or default_settings.privacy).model_dump(),
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
            
            result = db.db[self.collection_name].insert_one(new_settings)
            new_settings["id"] = str(result.inserted_id)
            
            return new_settings
    
    async def get_writing_style(self, user_id: str) -> WritingStyleSettings:
        settings = await self.get_user_settings(user_id)
        if settings and "writing_style" in settings:
            return WritingStyleSettings(**settings["writing_style"])
        return WritingStyleSettings()
    
    async def get_privacy_settings(self, user_id: str) -> PrivacySettings:
        settings = await self.get_user_settings(user_id)
        if settings and "privacy" in settings:
            return PrivacySettings(**settings["privacy"])
        return PrivacySettings()


user_settings_service = UserSettingsService()
