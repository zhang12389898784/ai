from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import datetime
from enum import Enum


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"


class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr


class UserCreate(UserBase):
    password: str = Field(..., min_length=6)
    
    @field_validator('password')
    @classmethod
    def validate_password(cls, v):
        if len(v.encode('utf-8')) > 72:
            return v[:72]
        return v


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(UserBase):
    id: str
    role: UserRole
    created_at: datetime
    is_active: bool
    
    class Config:
        from_attributes = True


class DocumentBase(BaseModel):
    title: str
    content: str = ""
    tags: List[str] = []


class DocumentCreate(DocumentBase):
    pass


class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None


class DocumentResponse(DocumentBase):
    id: str
    user_id: str
    is_deleted: bool = False
    deleted_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class AIRequest(BaseModel):
    prompt: str
    mode: str = "generate"
    context: Optional[str] = None
    max_tokens: Optional[int] = 1000
    model: Optional[str] = None  # 支持指定模型


class AIResponse(BaseModel):
    result: str
    usage: Optional[dict] = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenData(BaseModel):
    username: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    username: str
    email: EmailStr
    new_password: str = Field(..., min_length=6)

    @field_validator('new_password')
    @classmethod
    def validate_new_password(cls, v):
        if len(v.encode('utf-8')) > 72:
            return v[:72]
        return v


class AIModel(str, Enum):
    DEEPSEEK = "deepseek"
    GPT4 = "gpt4"
    GPT35 = "gpt35"
    CLAUDE = "claude"


class AIStyle(str, Enum):
    FORMAL = "formal"
    CASUAL = "casual"
    ACADEMIC = "academic"
    CREATIVE = "creative"
    HUMOROUS = "humorous"


class WritingTemplateType(str, Enum):
    ARTICLE = "article"
    ESSAY = "essay"
    EMAIL = "email"
    REPORT = "report"
    MARKETING = "marketing"
    STORY = "story"


class AIConfigBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)


class AIConfigCreate(AIConfigBase):
    ai_model: AIModel = AIModel.DEEPSEEK
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=1000, ge=100, le=4000)
    top_p: Optional[float] = Field(default=1.0, ge=0.0, le=1.0)
    style: Optional[AIStyle] = None
    is_default: bool = False


class AIConfigUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=500)
    ai_model: Optional[AIModel] = None
    temperature: Optional[float] = Field(None, ge=0.0, le=2.0)
    max_tokens: Optional[int] = Field(None, ge=100, le=4000)
    top_p: Optional[float] = Field(None, ge=0.0, le=1.0)
    style: Optional[AIStyle] = None
    is_default: Optional[bool] = None


class AIConfigResponse(AIConfigBase):
    id: str
    user_id: str
    ai_model: AIModel
    temperature: float
    max_tokens: int
    top_p: Optional[float]
    style: Optional[AIStyle]
    is_default: bool
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class PromptTemplateBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=2000)
    category: str = Field(..., max_length=50)


class PromptTemplateCreate(PromptTemplateBase):
    pass


class PromptTemplateUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, min_length=1, max_length=2000)
    category: Optional[str] = Field(None, max_length=50)
    is_shared: Optional[bool] = None
    shared_with: Optional[List[str]] = None
    is_public: Optional[bool] = None


class PromptTemplateResponse(PromptTemplateBase):
    id: str
    user_id: str
    is_shared: bool = False
    shared_with: List[str] = []
    is_public: bool = False
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ConversationBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)


class ConversationCreate(ConversationBase):
    pass


class ConversationResponse(BaseModel):
    id: str
    title: str
    user_id: str
    is_pinned: bool = False
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class MessageBase(BaseModel):
    content: str = Field(..., min_length=1, max_length=10000)
    role: str = Field(..., pattern="^(user|assistant)$")


class MessageCreate(MessageBase):
    conversation_id: Optional[str] = None


class ConversationPinUpdate(BaseModel):
    is_pinned: bool


class MessageResponse(BaseModel):
    id: str
    content: str
    role: str
    timestamp: datetime
    conversation_id: str
    user_id: str
    
    class Config:
        from_attributes = True


class WritingTemplateBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field(..., max_length=500)
    template_type: WritingTemplateType
    content: str = Field(..., min_length=1, max_length=5000)
    tags: List[str] = []
    is_system: bool = False


class WritingTemplateCreate(WritingTemplateBase):
    pass


class WritingTemplateUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=500)
    template_type: Optional[WritingTemplateType] = None
    content: Optional[str] = Field(None, min_length=1, max_length=5000)
    tags: Optional[List[str]] = None
    is_shared: Optional[bool] = None
    shared_with: Optional[List[str]] = None
    is_public: Optional[bool] = None


class WritingTemplateResponse(WritingTemplateBase):
    id: str
    user_id: str
    is_shared: bool = False
    shared_with: List[str] = []
    is_public: bool = False
    is_system: bool = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BookBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=500)


class BookCreate(BookBase):
    pass


class BookResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    user_id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ChapterBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: Optional[str] = Field(None, max_length=100000)


class ChapterCreate(ChapterBase):
    pass


class ChapterUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = Field(None, max_length=100000)


class ChapterResponse(BaseModel):
    id: str
    title: str
    content: Optional[str]
    book_id: str
    user_id: str
    order: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ShareBase(BaseModel):
    book_id: str = Field(..., min_length=1)
    description: Optional[str] = Field(None, max_length=500)


class ShareCreate(ShareBase):
    pass


class ShareResponse(BaseModel):
    id: str
    book_id: str
    book_title: str
    description: Optional[str]
    user_id: str
    like_count: int = 0
    created_at: datetime
    is_liked: Optional[bool] = None
    
    class Config:
        from_attributes = True


class ShareLikeCreate(BaseModel):
    pass


class ShareLikeResponse(BaseModel):
    share_id: str
    user_id: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class WritingStyleSettings(BaseModel):
    language_style: str = "formal"
    output_format: str = "markdown"
    auto_continue: bool = True
    auto_continue_length: int = 500
    creativity: int = 50
    max_length: int = 2000


class PrivacySettings(BaseModel):
    profile_visible: bool = True
    books_visible: bool = True


class UserSettingsBase(BaseModel):
    writing_style: WritingStyleSettings = WritingStyleSettings()
    privacy: PrivacySettings = PrivacySettings()


class UserSettingsUpdate(BaseModel):
    writing_style: Optional[WritingStyleSettings] = None
    privacy: Optional[PrivacySettings] = None


class UserSettingsResponse(BaseModel):
    id: str
    user_id: str
    writing_style: WritingStyleSettings
    privacy: PrivacySettings
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class CustomLanguageStyleBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    description: Optional[str] = Field(None, max_length=200)
    prompt: str = Field(..., min_length=1, max_length=500)


class CustomLanguageStyleCreate(CustomLanguageStyleBase):
    pass


class CustomLanguageStyleUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    description: Optional[str] = Field(None, max_length=200)
    prompt: Optional[str] = Field(None, min_length=1, max_length=500)


class CustomLanguageStyleResponse(CustomLanguageStyleBase):
    id: str
    user_id: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class AdminLogAction(str, Enum):
    USER_CREATE = "user_create"
    USER_UPDATE = "user_update"
    USER_DELETE = "user_delete"
    USER_TOGGLE_ACTIVE = "user_toggle_active"
    BOOK_VIEW = "book_view"
    BOOK_DELETE = "book_delete"
    SHARE_APPROVE = "share_approve"
    SHARE_REJECT = "share_reject"
    SHARE_DELETE = "share_delete"
    SYSTEM_CONFIG = "system_config"


class AdminLogTargetType(str, Enum):
    USER = "user"
    BOOK = "book"
    CHAPTER = "chapter"
    SHARE = "share"
    SYSTEM = "system"


class AdminLogBase(BaseModel):
    action: AdminLogAction
    target_type: AdminLogTargetType
    target_id: Optional[str] = None
    details: Optional[str] = None


class AdminLogCreate(AdminLogBase):
    admin_id: str
    ip_address: Optional[str] = None


class AdminLogResponse(AdminLogBase):
    id: str
    admin_id: str
    admin_username: Optional[str] = None
    ip_address: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class DashboardStats(BaseModel):
    users: dict
    content: dict
    ai: dict


class TrendDataPoint(BaseModel):
    date: str
    count: int


class UserTrendResponse(BaseModel):
    data: List[TrendDataPoint]


class ContentTrendResponse(BaseModel):
    books: List[TrendDataPoint]
    chapters: List[TrendDataPoint]
    shares: List[TrendDataPoint]


class AdminBookResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    user_id: str
    username: Optional[str] = None
    chapter_count: int = 0
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class AdminShareResponse(BaseModel):
    id: str
    book_id: str
    book_title: str
    description: Optional[str]
    user_id: str
    username: Optional[str] = None
    like_count: int = 0
    status: str = "active"
    created_at: datetime
    
    class Config:
        from_attributes = True


class ShareStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(approved|rejected)$")


class NotificationType(str, Enum):
    SHARE_APPROVED = "share_approved"
    SHARE_REJECTED = "share_rejected"
    BOOK_DELETED = "book_deleted"
    USER_DISABLED = "user_disabled"
    SYSTEM_ANNOUNCEMENT = "system_announcement"


class Notification(BaseModel):
    id: str
    user_id: Optional[str]
    type: NotificationType
    title: str
    content: str
    is_read: bool = False
    related_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class CreateNotificationRequest(BaseModel):
    user_id: Optional[str] = None
    type: NotificationType
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1, max_length=1000)
    related_id: Optional[str] = None


class NotificationResponse(BaseModel):
    id: str
    user_id: Optional[str]
    type: NotificationType
    title: str
    content: str
    is_read: bool
    related_id: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
