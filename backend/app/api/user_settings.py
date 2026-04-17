from fastapi import APIRouter, Depends, HTTPException
from app.api.auth import get_current_active_user
from app.models.schemas import UserSettingsResponse, UserSettingsUpdate
from app.services.user_settings_service import user_settings_service

router = APIRouter()


@router.get("/settings", response_model=UserSettingsResponse)
async def get_user_settings(current_user: dict = Depends(get_current_active_user)):
    settings = await user_settings_service.get_user_settings(str(current_user["id"]))
    if not settings:
        default_settings = await user_settings_service.create_or_update_user_settings(
            str(current_user["id"]),
            UserSettingsUpdate()
        )
        return default_settings
    settings["id"] = str(settings.get("_id", ""))
    return settings


@router.put("/settings", response_model=UserSettingsResponse)
async def update_user_settings(
    settings_data: UserSettingsUpdate,
    current_user: dict = Depends(get_current_active_user)
):
    settings = await user_settings_service.create_or_update_user_settings(
        str(current_user["id"]),
        settings_data
    )
    settings["id"] = str(settings.get("_id", ""))
    return settings


@router.get("/settings/writing-style")
async def get_writing_style(current_user: dict = Depends(get_current_active_user)):
    style = await user_settings_service.get_writing_style(str(current_user["id"]))
    return style.model_dump()
