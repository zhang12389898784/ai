from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.api import auth, documents, admin, ai_config, conversations, books, shares, user_settings, custom_language_styles, user_public, notifications

app = FastAPI(title="AI写作助手API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,
)


@app.on_event("startup")
async def startup_db_client():
    connect_to_mongo()


@app.on_event("shutdown")
async def shutdown_db_client():
    close_mongo_connection()


app.include_router(auth.router, prefix="/api/auth", tags=["认证"])
app.include_router(documents.router, prefix="/api/documents", tags=["文档"])
app.include_router(admin.router, prefix="/api/admin", tags=["管理"])
app.include_router(ai_config.router, prefix="/api/ai", tags=["AI配置"])
app.include_router(conversations.router, prefix="/api", tags=["对话"])
app.include_router(books.router, prefix="/api", tags=["书籍"])
app.include_router(shares.router, prefix="/api/shares", tags=["分享"])
app.include_router(user_settings.router, prefix="/api/user", tags=["用户设置"])
app.include_router(custom_language_styles.router, prefix="/api", tags=["自定义语言风格"])
app.include_router(user_public.router, prefix="/api", tags=["用户公开信息"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["通知"])


@app.get("/")
async def root():
    return {"message": "AI写作助手API", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}