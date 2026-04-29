from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import DocumentCreate, DocumentUpdate


class DocumentService:
    @property
    def collection(self):
        return db.db.documents
    
    def create_document(self, user_id: str, document_data: DocumentCreate) -> dict:
        document_dict = {
            "user_id": user_id,
            "title": document_data.title,
            "content": document_data.content,
            "tags": document_data.tags,
            "is_deleted": False,
            "deleted_at": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(document_dict)
        document_dict["_id"] = str(result.inserted_id)
        document_dict["id"] = str(result.inserted_id)
        
        return document_dict
    
    def get_document(self, document_id: str, user_id: str) -> Optional[dict]:
        try:
            document = self.collection.find_one({
                "_id": ObjectId(document_id),
                "user_id": user_id,
                "is_deleted": {"$ne": True}
            })
            if document:
                document["id"] = str(document["_id"])
                return document
        except:
            pass
        return None
    
    def get_user_documents(
        self,
        user_id: str,
        skip: int = 0,
        limit: int = 20,
        tag: Optional[str] = None,
        include_deleted: bool = False
    ) -> List[dict]:
        query = {"user_id": user_id}
        if not include_deleted:
            query["is_deleted"] = {"$ne": True}
        else:
            query["is_deleted"] = True
        if tag:
            query["tags"] = tag
        
        cursor = self.collection.find(query).sort("updated_at", -1).skip(skip).limit(limit)
        documents = []
        for document in cursor:
            document["id"] = str(document["_id"])
            documents.append(document)
        return documents
    
    def update_document(
        self,
        document_id: str,
        user_id: str,
        document_data: DocumentUpdate
    ) -> Optional[dict]:
        try:
            update_dict = {"updated_at": datetime.utcnow()}
            if document_data.title is not None:
                update_dict["title"] = document_data.title
            if document_data.content is not None:
                update_dict["content"] = document_data.content
            if document_data.tags is not None:
                update_dict["tags"] = document_data.tags
            
            result = self.collection.update_one(
                {"_id": ObjectId(document_id), "user_id": user_id, "is_deleted": {"$ne": True}},
                {"$set": update_dict}
            )
            
            if result.modified_count > 0:
                return self.get_document(document_id, user_id)
        except:
            pass
        return None
    
    def delete_document(self, document_id: str, user_id: str) -> bool:
        try:
            result = self.collection.update_one({
                "_id": ObjectId(document_id),
                "user_id": user_id,
                "is_deleted": {"$ne": True}
            }, {
                "$set": {
                    "is_deleted": True,
                    "deleted_at": datetime.utcnow(),
                    "updated_at": datetime.utcnow()
                }
            })
            return result.modified_count > 0
        except:
            return False
    
    def search_documents(
        self,
        user_id: str,
        keyword: str,
        skip: int = 0,
        limit: int = 20
    ) -> List[dict]:
        query = {
            "user_id": user_id,
            "is_deleted": {"$ne": True},
            "$or": [
                {"title": {"$regex": keyword, "$options": "i"}},
                {"content": {"$regex": keyword, "$options": "i"}}
            ]
        }
        
        cursor = self.collection.find(query).sort("updated_at", -1).skip(skip).limit(limit)
        documents = []
        for document in cursor:
            document["id"] = str(document["_id"])
            documents.append(document)
        return documents

    def restore_document(self, document_id: str, user_id: str) -> bool:
        try:
            result = self.collection.update_one(
                {"_id": ObjectId(document_id), "user_id": user_id, "is_deleted": True},
                {"$set": {"is_deleted": False, "deleted_at": None, "updated_at": datetime.utcnow()}}
            )
            return result.modified_count > 0
        except:
            return False


document_service = DocumentService()
