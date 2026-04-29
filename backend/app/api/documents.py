from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from typing import List, Optional
from app.models.schemas import DocumentCreate, DocumentUpdate, DocumentResponse, AIRequest, AIResponse
from app.services.document_service import document_service
from app.services.deepseek_service import deepseek_service
from app.api.auth import get_current_active_user
from app.services.langchain_service import langchain_service
from app.services.user_settings_service import user_settings_service
from app.services.language_style_service import language_style_service

router = APIRouter()


@router.post("", response_model=DocumentResponse)
async def create_document(
    document_data: DocumentCreate,
    current_user: dict = Depends(get_current_active_user)
):
    document = document_service.create_document(current_user["id"], document_data)
    return document


@router.get("", response_model=List[DocumentResponse])
async def get_documents(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    tag: Optional[str] = None,
    include_deleted: bool = Query(False),
    current_user: dict = Depends(get_current_active_user)
):
    documents = document_service.get_user_documents(
        current_user["id"],
        skip=skip,
        limit=limit,
        tag=tag,
        include_deleted=include_deleted
    )
    return documents


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    document = document_service.get_document(document_id, current_user["id"])
    if not document:
        raise HTTPException(status_code=404, detail="文档不存在")
    return document


@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: str,
    document_data: DocumentUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    document = document_service.update_document(
        document_id,
        current_user["id"],
        document_data
    )
    if not document:
        raise HTTPException(status_code=404, detail="文档不存在")
    return document


@router.delete("/{document_id}")
async def delete_document(
    document_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = document_service.delete_document(document_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="文档不存在")
    return {"message": "文档已删除"}


@router.post("/{document_id}/restore")
async def restore_document(
    document_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = document_service.restore_document(document_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="回收站中不存在该文档")
    return {"message": "文档已恢复"}


@router.get("/search/{keyword}", response_model=List[DocumentResponse])
async def search_documents(
    keyword: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_active_user)
):
    documents = document_service.search_documents(
        current_user["id"],
        keyword,
        skip=skip,
        limit=limit
    )
    return documents


@router.get("/ai/generate/stream")
async def generate_text_stream(
    prompt: str = Query(..., description="提示词"),
    mode: str = Query("generate", description="模式"),
    context: str = Query(None, description="上下文"),
    max_tokens: int = Query(1000, description="最大token数"),
    model: str = Query(None, description="模型名称"),
    language_style: str = Query(None, description="语言风格"),
    output_format: str = Query(None, description="输出格式"),
    creativity: int = Query(None, description="创造力"),
    current_user: dict = Depends(get_current_active_user)
):
    user_id = str(current_user["_id"])
    
    writing_style = await user_settings_service.get_writing_style(user_id)
    style_key = language_style or writing_style.language_style
    final_output_format = output_format or writing_style.output_format
    final_creativity = creativity if creativity is not None else writing_style.creativity
    final_max_tokens = max_tokens or writing_style.max_length
    
    style_prompt = await language_style_service.get_style_prompt(style_key, user_id)
    
    async def generate():
        try:
            async for chunk in langchain_service.generate_text_stream(
                prompt=prompt,
                mode=mode,
                context=context,
                max_tokens=final_max_tokens,
                model=model,
                style_prompt=style_prompt,
                output_format=final_output_format,
                creativity=final_creativity
            ):
                escaped_chunk = chunk.replace('\n', '\\n').replace('\r', '\\r')
                yield f"data: {escaped_chunk}\n\n"
        except Exception as e:
            error_msg = str(e).replace('\n', '\\n').replace('\r', '\\r')
            yield f"data: 错误: {error_msg}\n\n"
    
    return StreamingResponse(
        generate(), 
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@router.post("/ai/generate")
async def generate_text(
    request: AIRequest,
    current_user: dict = Depends(get_current_active_user)
):
    user_id = str(current_user["_id"])
    writing_style = await user_settings_service.get_writing_style(user_id)
    style_prompt = await language_style_service.get_style_prompt(writing_style.language_style, user_id)
    
    try:
        result = await langchain_service.generate_text(
            prompt=request.prompt,
            mode=request.mode,
            context=request.context,
            max_tokens=request.max_tokens or writing_style.max_length,
            model=request.model,
            style_prompt=style_prompt,
            output_format=writing_style.output_format,
            creativity=writing_style.creativity
        )
        return AIResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
