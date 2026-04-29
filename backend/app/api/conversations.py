from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List
from app.models.schemas import (
    ConversationCreate,
    ConversationResponse,
    ConversationPinUpdate,
    MessageCreate,
    MessageResponse,
)
from app.services.conversation_service import conversation_service, message_service
from app.api.auth import get_current_active_user

router = APIRouter()


@router.post("/conversations", response_model=ConversationResponse)
async def create_conversation(
    conversation_data: ConversationCreate,
    current_user: dict = Depends(get_current_active_user)
):
    conversation = conversation_service.create_conversation(current_user["id"], conversation_data)
    return conversation


@router.get("/conversations", response_model=List[ConversationResponse])
async def get_conversations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    keyword: str = Query("", description="按标题搜索"),
    current_user: dict = Depends(get_current_active_user)
):
    conversations = conversation_service.get_user_conversations(
        current_user["id"],
        skip=skip,
        limit=limit,
        keyword=keyword or None,
    )
    return conversations


@router.get("/conversations/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    conversation = conversation_service.get_conversation(conversation_id, current_user["id"])
    if not conversation:
        raise HTTPException(status_code=404, detail="对话不存在")
    return conversation


@router.put("/conversations/{conversation_id}", response_model=ConversationResponse)
async def update_conversation(
    conversation_id: str,
    conversation_data: ConversationCreate,
    current_user: dict = Depends(get_current_active_user)
):
    conversation = conversation_service.update_conversation(
        conversation_id,
        current_user["id"],
        conversation_data.title
    )
    if not conversation:
        raise HTTPException(status_code=404, detail="对话不存在")
    return conversation


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = conversation_service.delete_conversation(conversation_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="对话不存在")
    return {"message": "对话已删除"}


@router.patch("/conversations/{conversation_id}/pin", response_model=ConversationResponse)
async def pin_conversation(
    conversation_id: str,
    payload: ConversationPinUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    conversation = conversation_service.set_conversation_pinned(
        conversation_id,
        current_user["id"],
        payload.is_pinned,
    )
    if not conversation:
        raise HTTPException(status_code=404, detail="对话不存在")
    return conversation


@router.post("/conversations/{conversation_id}/messages", response_model=MessageResponse)
async def create_message(
    conversation_id: str,
    message_data: MessageCreate,
    current_user: dict = Depends(get_current_active_user)
):
    # 验证对话是否存在
    conversation = conversation_service.get_conversation(conversation_id, current_user["id"])
    if not conversation:
        raise HTTPException(status_code=404, detail="对话不存在")
    
    message_data.conversation_id = conversation_id
    message = await message_service.create_message(current_user["id"], message_data)
    return message


@router.get("/conversations/{conversation_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    conversation_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    current_user: dict = Depends(get_current_active_user)
):
    # 验证对话是否存在
    conversation = conversation_service.get_conversation(conversation_id, current_user["id"])
    if not conversation:
        raise HTTPException(status_code=404, detail="对话不存在")
    
    messages = message_service.get_conversation_messages(conversation_id, current_user["id"], skip=skip, limit=limit)
    return messages


@router.delete("/conversations/{conversation_id}/messages")
async def delete_messages(
    conversation_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = message_service.delete_conversation_messages(conversation_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="对话不存在")
    return {"message": "消息已删除"}
