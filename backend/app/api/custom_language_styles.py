from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.api.auth import get_current_active_user
from app.models.schemas import CustomLanguageStyleCreate, CustomLanguageStyleUpdate, CustomLanguageStyleResponse
from app.services.language_style_service import language_style_service

router = APIRouter()


@router.get("/language-styles")
async def get_all_styles(current_user: dict = Depends(get_current_active_user)):
    styles = await language_style_service.get_all_styles(str(current_user["id"]))
    return styles


@router.post("/language-styles", response_model=CustomLanguageStyleResponse)
async def create_custom_style(
    style_data: CustomLanguageStyleCreate,
    current_user: dict = Depends(get_current_active_user)
):
    style = await language_style_service.create_style(
        str(current_user["id"]),
        style_data
    )
    return style


@router.get("/language-styles/custom", response_model=List[CustomLanguageStyleResponse])
async def get_custom_styles(current_user: dict = Depends(get_current_active_user)):
    styles = await language_style_service.get_user_styles(str(current_user["id"]))
    return styles


@router.get("/language-styles/{style_id}", response_model=CustomLanguageStyleResponse)
async def get_custom_style(
    style_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    style = await language_style_service.get_style(style_id, str(current_user["id"]))
    if not style:
        raise HTTPException(status_code=404, detail="风格不存在")
    return style


@router.put("/language-styles/{style_id}", response_model=CustomLanguageStyleResponse)
async def update_custom_style(
    style_id: str,
    style_data: CustomLanguageStyleUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    style = await language_style_service.update_style(
        style_id,
        str(current_user["id"]),
        style_data
    )
    if not style:
        raise HTTPException(status_code=404, detail="风格不存在")
    return style


@router.delete("/language-styles/{style_id}")
async def delete_custom_style(
    style_id: str,
    current_user: dict = Depends(get_current_active_user)
):
    success = await language_style_service.delete_style(style_id, str(current_user["id"]))
    if not success:
        raise HTTPException(status_code=404, detail="风格不存在")
    return {"message": "风格已删除"}
