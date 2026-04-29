import logging
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from app.core.database import db
from app.models.schemas import ConversationCreate, MessageCreate
from app.services.deepseek_service import deepseek_service

logger = logging.getLogger(__name__)


class ConversationService:
    @property
    def collection(self):
        return db.db.conversations
    
    def create_conversation(self, user_id: str, conversation_data: ConversationCreate) -> dict:
        conversation_dict = {
            "user_id": user_id,
            "title": conversation_data.title,
            "is_pinned": False,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = self.collection.insert_one(conversation_dict)
        conversation_dict["_id"] = str(result.inserted_id)
        conversation_dict["id"] = str(result.inserted_id)
        
        return conversation_dict
    
    def get_conversation(self, conversation_id: str, user_id: str) -> Optional[dict]:
        try:
            conversation = self.collection.find_one({
                "_id": ObjectId(conversation_id),
                "user_id": user_id
            })
            if conversation:
                conversation["id"] = str(conversation["_id"])
                return conversation
        except:
            pass
        return None
    
    def get_user_conversations(self, user_id: str, skip: int = 0, limit: int = 50, keyword: Optional[str] = None) -> List[dict]:
        query: dict = {"user_id": user_id}
        if keyword:
            query["title"] = {"$regex": keyword, "$options": "i"}

        conversations = list(self.collection.find(query).sort([
            ("is_pinned", -1),
            ("updated_at", -1)
        ]).skip(skip).limit(limit))
        
        for conversation in conversations:
            conversation["id"] = str(conversation["_id"])
            if "is_pinned" not in conversation:
                conversation["is_pinned"] = False
        
        return conversations
    
    def update_conversation(self, conversation_id: str, user_id: str, title: str) -> Optional[dict]:
        try:
            result = self.collection.update_one(
                {"_id": ObjectId(conversation_id), "user_id": user_id},
                {"$set": {"title": title, "updated_at": datetime.utcnow()}}
            )
            
            if result.modified_count > 0:
                return self.get_conversation(conversation_id, user_id)
        except:
            pass
        return None
    
    def delete_conversation(self, conversation_id: str, user_id: str) -> bool:
        try:
            result = self.collection.delete_one({
                "_id": ObjectId(conversation_id),
                "user_id": user_id
            })
            return result.deleted_count > 0
        except:
            pass
        return False

    def set_conversation_pinned(self, conversation_id: str, user_id: str, is_pinned: bool) -> Optional[dict]:
        try:
            result = self.collection.update_one(
                {"_id": ObjectId(conversation_id), "user_id": user_id},
                {"$set": {"is_pinned": is_pinned, "updated_at": datetime.utcnow()}}
            )
            if result.modified_count >= 0:
                return self.get_conversation(conversation_id, user_id)
        except:
            pass
        return None


class MessageService:
    @property
    def collection(self):
        return db.db.messages
    
    async def create_message(self, user_id: str, message_data: MessageCreate) -> dict:
        message_dict = {
            "user_id": user_id,
            "content": message_data.content,
            "role": message_data.role,
            "conversation_id": message_data.conversation_id,
            "timestamp": datetime.utcnow()
        }
        
        result = self.collection.insert_one(message_dict)
        message_dict["_id"] = str(result.inserted_id)
        message_dict["id"] = str(result.inserted_id)
        
        # 如果是第一条消息且对话标题为"新对话"，使用 AI 生成标题
        if message_data.role == "user" and message_data.conversation_id:
            # 检查是否是第一条消息
            messages = self.get_conversation_messages(message_data.conversation_id, user_id, 0, 1)
            if len(messages) == 1:  # 只有一条消息，就是当前这条
                conversation_service = ConversationService()
                conversation = conversation_service.get_conversation(message_data.conversation_id, user_id)
                if conversation and conversation.get("title") == "新对话":
                    # 使用 AI 生成标题
                    try:
                        new_title = await deepseek_service.generate_title(message_data.content)
                        if new_title and new_title != "新对话":
                            conversation_service.update_conversation(message_data.conversation_id, user_id, new_title)
                    except Exception as e:
                        logger.error(f"AI 生成标题失败: {str(e)}")
        
        # 更新对话的 updated_at
        conversation_service = ConversationService()
        conversation_service.collection.update_one(
            {"_id": ObjectId(message_data.conversation_id)},
            {"$set": {"updated_at": datetime.utcnow()}}
        )
        
        return message_dict
    
    def get_conversation_messages(self, conversation_id: str, user_id: str, skip: int = 0, limit: int = 100) -> List[dict]:
        messages = list(self.collection.find({
            "conversation_id": conversation_id,
            "user_id": user_id
        }).sort("timestamp", 1).skip(skip).limit(limit))
        
        for message in messages:
            message["id"] = str(message["_id"])
        
        return messages
    
    def delete_conversation_messages(self, conversation_id: str, user_id: str) -> bool:
        try:
            result = self.collection.delete_many({
                "conversation_id": conversation_id,
                "user_id": user_id
            })
            return result.deleted_count > 0
        except:
            pass
        return False


conversation_service = ConversationService()
message_service = MessageService()
