# 移动端 (ai-writer-app) 依赖接口文档

基于电脑端 (`frontend-user`) 梳理，以下是移动端开发需要对接的 API 接口清单。统一的接口请求前缀一般为 `/api`。

## 1. 认证与用户模块 (Auth & User)

### 1.1 认证 (Auth)
- **登录**：`POST /auth/login` (请求体为 `FormData`: `username`, `password`)
- **注册**：`POST /auth/register` (请求体: `username`, `email`, `password`)
- **获取当前用户信息**：`GET /auth/me`
- **搜索用户**：`GET /auth/users/search?keyword=&skip=&limit=`

### 1.2 公开用户信息 (User Public)
- **获取用户公开信息**：`GET /users/{userId}/public`
- **获取用户的公开分享列表**：`GET /users/{userId}/shares?skip=&limit=`

---

## 2. 作品与章节模块 (Books & Chapters)

### 2.1 作品管理 (Books)
- **创建作品**：`POST /books` (请求体: `title`, `description`)
- **获取我的作品列表**：`GET /books`
- **获取作品详情**：`GET /books/{id}`
- **更新作品**：`PUT /books/{id}` (请求体: `title`, `description`)
- **删除作品**：`DELETE /books/{id}`
- **获取公开作品详情**：`GET /books/public/{id}`

### 2.2 章节管理 (Chapters)
- **创建章节**：`POST /books/{bookId}/chapters` (请求体: `title`, `content`)
- **获取章节列表**：`GET /books/{bookId}/chapters`
- **获取单个章节详情**：`GET /books/{bookId}/chapters/{chapterId}`
- **更新章节**：`PUT /books/{bookId}/chapters/{chapterId}` (请求体: `title`, `content`)
- **删除章节**：`DELETE /chapters/{chapterId}`
- **获取公开章节列表**：`GET /books/public/{bookId}/chapters`
- **获取公开章节详情**：`GET /books/public/{bookId}/chapters/{chapterId}`

---

## 3. AI 辅助与对话模块 (AI & Conversations)

### 3.1 独立 AI 生成 (AI)
- **生成文本 (普通请求)**：`POST /documents/ai/generate` (请求体: `prompt`, `mode`, `context`, `max_tokens`, `model`)
- **生成文本 (SSE 流式请求)**：`GET /documents/ai/generate/stream?prompt=&mode=&max_tokens=&context=&model=`

### 3.2 章节内 AI 辅助 (Chapter AI)
- **章节内容生成 (流式)**：`POST /books/{bookId}/chapters/{chapterId}/generate`
- **章节内容润色 (流式)**：`POST /books/{bookId}/chapters/{chapterId}/polish`
- **章节内容续写 (流式)**：`POST /books/{bookId}/chapters/{chapterId}/continue`
*(注：以上三个接口移动端如果对接流式，可参考 PC 端使用 Fetch 配合 TextDecoder 解析 `body.getReader()` 数据)*

### 3.3 AI 对话会话管理 (Conversations)
- **创建会话**：`POST /conversations` (请求体: `title`)
- **获取会话列表**：`GET /conversations?skip=&limit=`
- **获取会话详情**：`GET /conversations/{id}`
- **更新会话**：`PUT /conversations/{id}`
- **删除会话**：`DELETE /conversations/{id}`
- **发送消息/创建消息**：`POST /conversations/{conversationId}/messages` (请求体: `content`, `role`)
- **获取会话消息历史**：`GET /conversations/{conversationId}/messages?skip=&limit=`
- **清空会话消息**：`DELETE /conversations/{conversationId}/messages`

---

## 4. 分享与社区模块 (Share)

- **创建分享**：`POST /shares` (请求体: `book_id`, `description`)
- **获取分享大厅列表**：`GET /shares/shares-list?skip=&limit=&sort_by=`
- **获取指定用户分享列表**：`GET /shares/user/{userId}?skip=&limit=`
- **获取分享详情**：`GET /shares/{id}`
- **删除分享**：`DELETE /shares/{id}`
- **点赞分享**：`POST /shares/{shareId}/like`
- **取消点赞分享**：`DELETE /shares/{shareId}/like`
- **检查是否已点赞**：`GET /shares/{shareId}/liked`

---

## 5. 消息通知与个人设置 (Notifications & Settings)

### 5.1 消息通知 (Notifications)
- **获取通知列表**：`GET /notifications?skip=&limit=&unread_only=`
- **获取未读通知数量**：`GET /notifications/count?unread_only=`
- **标记单条为已读**：`PUT /notifications/{notificationId}/read`
- **标记所有为已读**：`PUT /notifications/read-all`
- **删除通知**：`DELETE /notifications/{notificationId}`
- **获取系统公告**：`GET /notifications/announcements?skip=&limit=`

### 5.2 个人设置 (User Settings)
- **获取个人设置**：`GET /user/settings`
- **更新个人设置**：`PUT /user/settings` (请求体: `writing_style`, `privacy` 配置对象)
- **获取写作偏好设置**：`GET /user/settings/writing-style`