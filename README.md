# AI写作助手

一个基于React和Python FastAPI的双端AI写作助手系统，集成了DeepSeek AI服务。

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- Ant Design
- React Router
- Axios

### 后端
- Python 3.9+
- FastAPI
- MongoDB
- PyMongo
- DeepSeek API

## 功能特性

### 用户端
- 用户注册/登录
- AI写作生成（生成、续写、改写、润色、扩写）
- 文档管理（创建、编辑、删除、搜索）
- 个人设置

### 管理员端
- 用户管理（查看、禁用、删除）
- 角色管理
- 数据统计

## 项目结构

```
毕设/
├── backend/                 # Python后端
│   ├── app/
│   │   ├── api/            # API路由
│   │   ├── core/           # 核心配置
│   │   ├── models/         # 数据模型
│   │   ├── services/       # 业务逻辑
│   │   └── utils/          # 工具函数
│   ├── main.py             # 应用入口
│   ├── requirements.txt    # Python依赖
│   └── .env                # 环境变量
└── frontend/               # React前端
    ├── src/
    │   ├── components/     # 组件
    │   ├── pages/          # 页面
    │   ├── services/       # API服务
    │   ├── contexts/       # React Context
    │   └── utils/          # 工具函数
    └── package.json        # Node依赖
```

## 快速开始

### 前置要求
- Python 3.9+
- Node.js 18+
- MongoDB 4.4+
- DeepSeek API Key

### 后端启动

1. 安装依赖：
```bash
cd backend
pip install -r requirements.txt
```

2. 配置环境变量：
编辑 `.env` 文件，设置DeepSeek API密钥

3. 启动MongoDB：
```bash
mongod --port 27017
```

4. 启动后端服务：
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 前端启动

1. 安装依赖：
```bash
cd frontend
npm install
```

2. 启动开发服务器：
```bash
npm run dev
```

3. 访问应用：
打开浏览器访问 http://localhost:5173

## API文档

启动后端服务后，访问 http://localhost:8000/docs 查看Swagger API文档

## 默认管理员账号

首次注册后，可以通过数据库手动将用户角色设置为admin，或在代码中创建默认管理员。

## 开发说明

### 添加新功能
1. 后端：在 `app/api/` 添加路由，在 `app/services/` 添加业务逻辑
2. 前端：在 `src/pages/` 添加页面，在 `src/services/` 添加API调用

### 数据库操作
- MongoDB连接配置：`backend/app/core/database.py`
- 数据模型：`backend/app/models/schemas.py`

## 许可证

MIT License