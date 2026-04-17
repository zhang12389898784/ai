from typing import List, Optional
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import CustomLanguageStyleCreate, CustomLanguageStyleUpdate


PRESET_STYLES = [
    {
        "id": "formal",
        "name": "正式严谨",
        "description": "适合学术或商务场景，使用正式、严谨的语言风格",
        "prompt": "请使用正式、严谨的语言风格，适合学术或商务场景。",
        "is_preset": True
    },
    {
        "id": "casual",
        "name": "轻松随意",
        "description": "适合日常交流或社交媒体，使用轻松、随意的语言风格",
        "prompt": "请使用轻松、随意的语言风格，适合日常交流或社交媒体。",
        "is_preset": True
    },
    {
        "id": "literary",
        "name": "文学优美",
        "description": "注重修辞和意境，使用优美、文学性的语言风格",
        "prompt": "请使用优美、文学性的语言风格，注重修辞和意境。",
        "is_preset": True
    }
]


class LanguageStyleService:
    def __init__(self):
        self.collection_name = "language_styles"
    
    async def init_preset_styles(self):
        existing = db.db[self.collection_name].count_documents({"is_preset": True})
        if existing == 0:
            for style in PRESET_STYLES:
                db.db[self.collection_name].insert_one({
                    **style,
                    "user_id": "system",
                    "created_at": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                })
    
    async def get_all_styles(self, user_id: str) -> List[dict]:
        await self.init_preset_styles()
        
        styles = list(db.db[self.collection_name].find({
            "$or": [
                {"user_id": "system", "is_preset": True},
                {"user_id": user_id}
            ]
        }).sort([("is_preset", -1), ("created_at", 1)]))
        
        for style in styles:
            if "_id" in style:
                style["id"] = str(style["_id"])
                if not style.get("is_preset"):
                    del style["_id"]
                else:
                    del style["_id"]
        
        return styles
    
    async def get_style_prompt(self, style_key: str, user_id: str) -> Optional[str]:
        if style_key in ["formal", "casual", "literary"]:
            preset = next((s for s in PRESET_STYLES if s["id"] == style_key), None)
            return preset["prompt"] if preset else None
        
        if style_key.startswith("custom_"):
            style_id = style_key[7:]
            try:
                style = db.db[self.collection_name].find_one({
                    "_id": ObjectId(style_id),
                    "user_id": user_id
                })
                if style:
                    return style.get("prompt")
            except:
                pass
        
        return None
    
    async def create_style(self, user_id: str, style_data: CustomLanguageStyleCreate) -> dict:
        style = {
            "name": style_data.name,
            "description": style_data.description,
            "prompt": style_data.prompt,
            "user_id": user_id,
            "is_preset": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        result = db.db[self.collection_name].insert_one(style)
        style["id"] = str(result.inserted_id)
        return style
    
    async def get_user_styles(self, user_id: str) -> List[dict]:
        styles = list(db.db[self.collection_name].find({
            "user_id": user_id,
            "is_preset": False
        }).sort("created_at", -1))
        
        for style in styles:
            style["id"] = str(style["_id"])
        return styles
    
    async def get_style(self, style_id: str, user_id: str) -> Optional[dict]:
        try:
            style = db.db[self.collection_name].find_one({
                "_id": ObjectId(style_id),
                "user_id": user_id,
                "is_preset": False
            })
            if style:
                style["id"] = str(style["_id"])
            return style
        except:
            return None
    
    async def update_style(self, style_id: str, user_id: str, style_data: CustomLanguageStyleUpdate) -> Optional[dict]:
        update_data = {"updated_at": datetime.utcnow()}
        if style_data.name is not None:
            update_data["name"] = style_data.name
        if style_data.description is not None:
            update_data["description"] = style_data.description
        if style_data.prompt is not None:
            update_data["prompt"] = style_data.prompt
        
        try:
            result = db.db[self.collection_name].update_one(
                {"_id": ObjectId(style_id), "user_id": user_id, "is_preset": False},
                {"$set": update_data}
            )
            if result.matched_count > 0:
                return await self.get_style(style_id, user_id)
        except:
            pass
        return None
    
    async def delete_style(self, style_id: str, user_id: str) -> bool:
        try:
            result = db.db[self.collection_name].delete_one({
                "_id": ObjectId(style_id),
                "user_id": user_id,
                "is_preset": False
            })
            return result.deleted_count > 0
        except:
            return False


language_style_service = LanguageStyleService()
