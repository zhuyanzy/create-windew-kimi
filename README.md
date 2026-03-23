# Electron + Vue 3 + TypeScript + Vite 桌面应用

一个完整的桌面 GUI 应用脚手架，采用 Electron + Vue 3 + TypeScript + Vite 技术栈。

## 核心特性

### 1. 高级窗口管理 (Window Management)
- **多窗口支持**：主窗口 + 子窗口/设置窗口
- **WindowManager 类**：统一创建、销毁、最小化、最大化窗口
- 支持模态窗口、父子窗口关系
- 窗口状态跟踪和管理

### 2. 本地数据存储 (Local Storage)
- **electron-store**：存储应用配置和用户数据
- **安全的 IPC 通道**：渲染进程通过 IPC 读写数据
- **Vue Composable (`useAppStore`)**：简化前端对本地存储的调用
- 支持主题、语言、窗口大小等配置持久化

### 3. 系统 API 集成 (System API)
- **文件系统操作**：使用 `dialog` 模块选择文件夹/文件
- **目录读取**：读取选定目录下的文件列表
- **最近文件记录**：自动记录最近访问的文件

### 4. 安全最佳实践
- **Context Isolation**：启用上下文隔离
- **Preload Script**：仅暴露必要的 API 给渲染进程
- **CSP 策略**：配置内容安全策略

## 项目结构

```
electron-vue-app/
├── electron/                 # Electron 主进程代码
│   ├── main.ts              # 主入口文件
│   ├── preload.ts           # Preload 脚本 (安全桥梁)
│   ├── WindowManager.ts     # 窗口管理器
│   └── store.ts             # electron-store 配置
├── src/                     # Vue 3 渲染进程代码
│   ├── main.ts              # Vue 入口
│   ├── App.vue              # 根组件
│   ├── router/              # Vue Router
│   ├── views/               # 页面视图
│   │   ├── MainView.vue     # 主窗口页面
│   │   └── SettingsView.vue # 设置窗口页面
│   └── composables/         # Vue Composables
│       ├── useAppStore.ts   # 本地存储操作
│       ├── useFileSystem.ts # 文件系统操作
│       └── useWindow.ts     # 窗口操作
├── package.json
├── vite.config.ts
├── tsconfig.json
└── electron-builder.json5
```

## 安装和运行

```bash
# 安装依赖
npm install

# 开发模式运行
npm run electron:dev

# 构建应用
npm run electron:build
```

## API 参考

### Window API (useWindow)

```typescript
const { 
  createWindow,      // 创建新窗口
  closeWindow,       // 关闭窗口
  minimizeWindow,    // 最小化窗口
  maximizeWindow,    // 最大化/还原窗口
  hideWindow,        // 隐藏窗口
  showWindow,        // 显示窗口
  openSettingsWindow // 打开设置窗口
} = useWindow()
```

### Store API (useAppStore)

```typescript
const { 
  appState,          // 应用配置状态 (readonly)
  userState,         // 用户配置状态 (readonly)
  setTheme,          // 设置主题
  setLanguage,       // 设置语言
  setUserName,       // 设置用户名
  addRecentFile,     // 添加最近文件
  clearAllData       // 清除所有数据
} = useAppStore()
```

### File System API (useFileSystem)

```typescript
const { 
  selectedFolder,    // 选中的文件夹路径 (readonly)
  fileList,          // 文件列表 (readonly)
  selectFolder,      // 选择文件夹
  selectFile,        // 选择文件
  readDirectory,     // 读取目录内容
  formatFileSize,    // 格式化文件大小
  formatDate         // 格式化日期
} = useFileSystem()
```

## 技术栈

- **Electron** ^28.0.0 - 桌面应用框架
- **Vue 3** ^3.4.0 - 前端框架
- **TypeScript** ^5.3.0 - 类型系统
- **Vite** ^5.0.0 - 构建工具
- **electron-store** ^8.1.0 - 本地数据存储
- **Vue Router** - 路由管理
