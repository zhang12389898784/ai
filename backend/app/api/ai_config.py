from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from app.models.schemas import AIConfigCreate, AIConfigUpdate, AIConfigResponse, PromptTemplateCreate, PromptTemplateUpdate, PromptTemplateResponse, WritingTemplateCreate, WritingTemplateUpdate, WritingTemplateResponse
from app.services.ai_config_service import ai_config_service
from app.services.prompt_template_service import prompt_template_service
from app.services.writing_template_service import writing_template_service
from app.core.ai_config import get_enabled_models, SUPPORTED_MODELS, DEFAULT_MODEL
from app.api.auth import get_current_active_user

router = APIRouter()


@router.get("/models")
async def get_available_models(
    current_user: dict = Depends(get_current_active_user)
):
    """获取所有可用的 AI 模型列表"""
    enabled_models = get_enabled_models()
    models_info = []
    
    for model_name in enabled_models:
        config = SUPPORTED_MODELS[model_name]
        models_info.append({
            "name": config.name,
            "provider": config.provider,
            "model": config.model,
            "is_default": model_name == DEFAULT_MODEL,
            "temperature": config.temperature,
            "max_tokens": config.max_tokens
        })
    
    return {
        "models": models_info,
        "default_model": DEFAULT_MODEL
    }


@router.post("/configs", response_model=AIConfigResponse)
async def create_config(
    config_data: AIConfigCreate,
    current_user: dict = Depends(get_current_active_user)
):
    config = ai_config_service.create_config(current_user["id"], config_data)
    return config


@router.get("/configs", response_model=List[AIConfigResponse])
async def get_configs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_active_user)
):
    configs = ai_config_service.get_user_configs(current_user["id"], skip=skip, limit=limit)
    return configs


@router.get("/configs/default", response_model=AIConfigResponse)
async def get_default_config(
    current_user: dict = Depends(get_current_active_user)
):
    config = ai_config_service.get_default_config(current_user["id"])
    if not config:
        raise HTTPException(status_code=404, detail="默认配置不存在")
    return config


@router.get("/configs/{config_id}", response_model=AIConfigResponse)
async def get_config(
    config_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    config = ai_config_service.get_config(config_id, current_user["id"])
    if not config:
        raise HTTPException(status_code=404, detail="配置不存在")
    return config


@router.put("/configs/{config_id}", response_model=AIConfigResponse)
async def update_config(
    config_id: str,
    config_data: AIConfigUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    config = ai_config_service.update_config(config_id, current_user["id"], config_data)
    if not config:
        raise HTTPException(status_code=404, detail="配置不存在")
    return config


@router.delete("/configs/{config_id}")
async def delete_config(
    config_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = ai_config_service.delete_config(config_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="配置不存在")
    return {"message": "配置已删除"}


@router.post("/configs/{config_id}/set-default")
async def set_default_config(
    config_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = ai_config_service.set_default_config(config_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="配置不存在")
    return {"message": "已设置为默认配置"}


@router.post("/prompt-templates", response_model=PromptTemplateResponse)
async def create_prompt_template(
    template_data: PromptTemplateCreate,
    current_user: dict = Depends(get_current_active_user)
):
    template = prompt_template_service.create_template(current_user["id"], template_data)
    return template


@router.get("/prompt-templates", response_model=List[PromptTemplateResponse])
async def get_prompt_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_active_user)
):
    templates = prompt_template_service.get_user_templates(current_user["id"], skip=skip, limit=limit, category=category)
    return templates


@router.get("/prompt-templates/shared", response_model=List[PromptTemplateResponse])
async def get_shared_prompt_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_active_user)
):
    templates = prompt_template_service.get_shared_templates(current_user["id"], skip=skip, limit=limit, category=category)
    return templates


@router.get("/prompt-templates/categories")
async def get_prompt_template_categories(
    current_user: dict = Depends(get_current_active_user)
):
    categories = prompt_template_service.get_categories(current_user["id"])
    return categories


@router.get("/prompt-templates/{template_id}", response_model=PromptTemplateResponse)
async def get_prompt_template(
    template_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    template = prompt_template_service.get_template(template_id, current_user["id"])
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template


@router.put("/prompt-templates/{template_id}", response_model=PromptTemplateResponse)
async def update_prompt_template(
    template_id: str,
    template_data: PromptTemplateUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    template = prompt_template_service.update_template(template_id, current_user["id"], template_data)
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template


@router.delete("/prompt-templates/{template_id}")
async def delete_prompt_template(
    template_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = prompt_template_service.delete_template(template_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="模板不存在")
    return {"message": "模板已删除"}


@router.post("/writing-templates", response_model=WritingTemplateResponse)
async def create_writing_template(
    template_data: WritingTemplateCreate,
    current_user: dict = Depends(get_current_active_user)
):
    template = writing_template_service.create_template(current_user["id"], template_data)
    return template


@router.get("/writing-templates", response_model=List[WritingTemplateResponse])
async def get_writing_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    template_type: Optional[str] = None,
    current_user: dict = Depends(get_current_active_user)
):
    from app.models.schemas import WritingTemplateType
    type_enum = WritingTemplateType(template_type) if template_type else None
    templates = writing_template_service.get_user_templates(current_user["id"], skip=skip, limit=limit, template_type=type_enum)
    return templates


@router.get("/writing-templates/shared", response_model=List[WritingTemplateResponse])
async def get_shared_writing_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    template_type: Optional[str] = None,
    current_user: dict = Depends(get_current_active_user)
):
    from app.models.schemas import WritingTemplateType
    type_enum = WritingTemplateType(template_type) if template_type else None
    templates = writing_template_service.get_shared_templates(current_user["id"], skip=skip, limit=limit, template_type=type_enum)
    return templates


@router.get("/writing-templates/public", response_model=List[WritingTemplateResponse])
async def get_public_writing_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    template_type: Optional[str] = None,
    current_user: dict = Depends(get_current_active_user)
):
    from app.models.schemas import WritingTemplateType
    type_enum = WritingTemplateType(template_type) if template_type else None
    templates = writing_template_service.get_public_templates(skip=skip, limit=limit, template_type=type_enum)
    return templates


@router.get("/writing-templates/{template_id}", response_model=WritingTemplateResponse)
async def get_writing_template(
    template_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    template = writing_template_service.get_template(template_id, current_user["id"])
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template


@router.put("/writing-templates/{template_id}", response_model=WritingTemplateResponse)
async def update_writing_template(
    template_id: str,
    template_data: WritingTemplateUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    template = writing_template_service.update_template(template_id, current_user["id"], template_data)
    if not template:
        raise HTTPException(status_code=404, detail="模板不存在")
    return template


@router.delete("/writing-templates/{template_id}")
async def delete_writing_template(
    template_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = writing_template_service.delete_template(template_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="模板不存在")
    return {"message": "模板已删除"}