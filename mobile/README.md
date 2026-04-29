# AI写作助手 - 移动端 (React Native)

本项目是基于 Expo 构建的 AI 写作助手移动端应用。

## 技术栈

- **框架**: [Expo](https://expo.dev/) (React Native)
- **导航**: [React Navigation](https://reactnavigation.org/)
- **UI 组件库**: [React Native Paper](https://reactnativepaper.com/)
- **状态管理**: [Zustand](https://github.com/pmndrs/zustand)
- **网络请求**: [Axios](https://axios-http.com/)
- **图标**: [@expo/vector-icons](https://docs.expo.dev/guides/icons/)

## 快速开始

1. **安装依赖**:
   ```bash
   cd mobile
   npm install
   ```

2. **配置环境**:
   在 `mobile` 目录下创建 `.env` 文件并配置后端 API 地址：
   ```
   API_URL=http://your-backend-ip:8000
   ```

3. **启动项目**:
   ```bash
   npx expo start
   ```

## 目录结构

- `src/api`: API 请求封装
- `src/components`: 通用 UI 组件
- `src/hooks`: 自定义 Hook
- `src/navigation`: 导航配置
- `src/screens`: 业务页面
- `src/store`: 状态管理
- `src/theme`: 主题配置
