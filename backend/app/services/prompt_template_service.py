from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import PromptTemplateCreate, PromptTemplateUpdate


class PromptTemplateService:
    @property
    def collection(self):
        return db.db.prompt_templates
    
    def create_template(self, user_id: str, template_data: PromptTemplateCreate) -> dict:
        template_dict = {
            "user_id": user_id,
            "title": template_data.title,
            "content": template_data.content,
            "category": template_data.category,
            "is_shared": False,
            "shared_with": [],
            "is_public": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(template_dict)
        template_dict["_id"] = str(result.inserted_id)
        template_dict["id"] = str(result.inserted_id)
        return template_dict
    
    def get_template(self, template_id: str, user_id: str) -> Optional[dict]:
        try:
            template = self.collection.find_one({
                "_id": ObjectId(template_id),
                "$or": [
                    {"user_id": user_id},
                    {"is_public": True},
                    {"is_shared": True, "shared_with": user_id}
                ]
            })
            if template:
                template["id"] = str(template["_id"])
            return template
        except:
            pass
        return None
    
    def get_user_templates(self, user_id: str, skip: int = 0, limit: int = 20, category: Optional[str] = None) -> List[dict]:
        query = {"user_id": user_id}
        if category:
            query["category"] = category
        
        cursor = self.collection.find(query).sort("updated_at", -1).skip(skip).limit(limit)
        templates = []
        for template in cursor:
            template["id"] = str(template["_id"])
            templates.append(template)
        return templates
    
    def get_shared_templates(self, user_id: str, skip: int = 0, limit: int = 20, category: Optional[str] = None) -> List[dict]:
        query = {
            "$or": [
                {"is_public": True},
                {"is_shared": True, "shared_with": user_id}
            ]
        }
        if category:
            query["category"] = category
        
        cursor = self.collection.find(query).sort("updated_at", -1).skip(skip).limit(limit)
        templates = []
        for template in cursor:
            template["id"] = str(template["_id"])
            templates.append(template)
        return templates
    
    def update_template(self, template_id: str, user_id: str, template_data: PromptTemplateUpdate) -> Optional[dict]:
        try:
            update_dict = {"updated_at": datetime.utcnow()}
            
            if template_data.title is not None:
                update_dict["title"] = template_data.title
            if template_data.content is not None:
                update_dict["content"] = template_data.content
            if template_data.category is not None:
                update_dict["category"] = template_data.category
            if template_data.is_shared is not None:
                update_dict["is_shared"] = template_data.is_shared
            if template_data.shared_with is not None:
                update_dict["shared_with"] = template_data.shared_with
            if template_data.is_public is not None:
                update_dict["is_public"] = template_data.is_public
            
            result = self.collection.update_one(
                {"_id": ObjectId(template_id), "user_id": user_id},
                {"$set": update_dict}
            )
            
            if result.modified_count > 0:
                return self.get_template(template_id, user_id)
        except:
            pass
        return None
    
    def delete_template(self, template_id: str, user_id: str) -> bool:
        try:
            result = self.collection.delete_one({
                "_id": ObjectId(template_id),
                "user_id": user_id
            })
            return result.deleted_count > 0
        except:
            return False
    
    def get_categories(self, user_id: str) -> List[str]:
        categories = self.collection.distinct("category", {"user_id": user_id})
        return categories


prompt_template_service = PromptTemplateService()