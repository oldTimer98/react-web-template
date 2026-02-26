# RuoYi React Admin

[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://zh.wikipedia.org/wiki/MIT%E8%A8%B1%E5%8F%AF%E8%AD%89)

基于 **React 19 + TypeScript + Ant Design 5 + Vite 7** 构建的中后台管理系统模板，配合 RuoYi-Nest 后端服务使用。

## 技术栈

| 分类 | 技术方案                                     |
| ---- | -------------------------------------------- |
| 框架 | React 19 + TypeScript 5.9                    |
| 构建 | Vite 7 + SWC                                 |
| 路由 | React Router 7                               |
| 请求 | Axios                                        |
| 状态 | Zustand 5                                    |
| UI   | Ant Design 5                                 |
| 样式 | Tailwind CSS v4 + Sass                       |
| 规范 | ESLint + Prettier + Husky + Commitlint + czg |

## 功能特性

- **权限管理** — 基于 Token 的认证 + 路由守卫 + 动态菜单渲染
- **布局系统** — 侧边栏 + 顶栏 + TagsView 标签页 + 面包屑导航
- **系统布局配置** — 主题色、侧边栏主题、TagsView 开关、固定 Header 等
- **系统管理** — 用户 / 角色 / 菜单 / 部门 / 岗位 / 字典 / 参数 / 通知公告
- **系统监控** — 在线用户 / 定时任务 / 操作日志 / 登录日志 / 服务监控 / 缓存监控
- **系统工具** — 代码生成 / 系统接口 (Swagger)
- **请求封装** — Axios 拦截器 + 统一错误处理 + 请求日志（开发环境彩色输出）
- **构建优化** — 分包策略（core / antd 独立 chunk）、gzip + brotli 预压缩、生产环境自动移除 console
- **代码规范** — ESLint Flat Config + Prettier + Husky pre-commit + Commitlint + czg
- **全局错误兜底** — ErrorBoundary 防止白屏

## 项目结构

```
├── public/                          # 静态资源
├── src/
│   ├── api/                         # 接口模块
│   │   ├── login.ts                 # 登录相关
│   │   ├── menu.ts                  # 菜单路由
│   │   ├── system/                  # 系统管理 API
│   │   ├── monitor/                 # 系统监控 API
│   │   └── tool/                    # 系统工具 API
│   ├── assets/                      # 静态资源 + 样式
│   │   ├── images/
│   │   └── styles/
│   │       ├── global.scss          # 全局样式入口
│   │       ├── antd-overrides.scss  # Ant Design 样式覆盖
│   │       └── tailwind.css         # Tailwind 入口
│   ├── components/                  # 公共组件
│   │   ├── DictTag/                 # 字典标签
│   │   ├── ErrorBoundary/           # 全局错误边界
│   │   └── RightToolbar/            # 右侧工具栏
│   ├── hooks/                       # 自定义 Hooks
│   │   └── useDict.ts              # 字典数据 Hook
│   ├── layout/                      # 布局
│   │   ├── index.tsx                # 主布局
│   │   └── components/
│   │       ├── HeaderBar/           # 顶部导航栏
│   │       ├── Sidebar/             # 侧边栏
│   │       ├── TagsView/            # 标签页
│   │       └── Settings/            # 系统配置面板
│   ├── pages/                       # 页面
│   │   ├── login/                   # 登录页
│   │   ├── dashboard/               # 首页
│   │   ├── error/                   # 错误页 (401/404)
│   │   ├── system/                  # 系统管理
│   │   ├── monitor/                 # 系统监控
│   │   └── tool/                    # 系统工具
│   ├── router/                      # 路由
│   │   ├── index.tsx                # 路由配置
│   │   └── AuthGuard.tsx            # 权限守卫
│   ├── stores/                      # Zustand 状态管理
│   │   ├── useUserStore.ts
│   │   ├── usePermissionStore.ts
│   │   ├── useAppStore.ts
│   │   ├── useSettingsStore.ts
│   │   └── useTagsViewStore.ts
│   ├── types/                       # TypeScript 类型
│   ├── utils/                       # 工具函数
│   │   ├── request.ts               # Axios 封装
│   │   ├── auth.ts                  # Token 管理
│   │   ├── ruoyi.ts                 # 通用工具
│   │   ├── validate.ts              # 校验工具
│   │   ├── download.ts              # 文件下载
│   │   ├── storage.ts               # localStorage 封装
│   │   └── log.ts                   # 请求日志
│   ├── App.tsx                      # 根组件
│   ├── main.tsx                     # 入口
│   └── settings.ts                  # 默认配置
├── .env                             # 通用环境变量
├── .env.development                 # 开发环境
├── .env.production                  # 生产环境
├── vite.config.ts                   # Vite 配置
├── eslint.config.js                 # ESLint 配置
├── .prettierrc                      # Prettier 配置
└── tsconfig.json                    # TypeScript 配置
```

## 环境变量

| 变量                   | 说明                          | 默认值                                       |
| ---------------------- | ----------------------------- | -------------------------------------------- |
| `VITE_APP_TITLE`       | 应用标题                      | `RuoYi 管理系统`                              |
| `VITE_BASE_PATH`       | 部署基础路径                  | `/`                                           |
| `VITE_PORT`            | 开发服务器端口                | `3100`                                        |
| `VITE_OPEN`            | 是否自动打开浏览器            | `false`                                       |
| `VITE_API_BASE_URL`    | API 请求基础路径              | `/dev-api`                                    |
| `VITE_PROXY_TARGET`    | 开发环境代理目标地址          | `http://localhost:8080`                       |
| `VITE_API_TIMEOUT`     | 请求超时时间（ms）            | `15000`                                       |
| `VITE_BUILD_GZIP`      | 是否开启 gzip + brotli 预压缩 | `false`                                       |
| `VITE_DROP_CONSOLE`    | 构建时是否移除 console        | `false`                                       |
| `VITE_OUT_DIR`         | 构建输出目录                  | `dist`                                        |
| `VITE_SHOW_SETTINGS`   | 是否显示布局配置面板          | `true`                                        |
| `VITE_TAGS_VIEW`       | 是否显示 TagsView             | `true`                                        |
| `VITE_FIXED_HEADER`    | 是否固定头部                  | `true`                                        |
| `VITE_SIDEBAR_LOGO`    | 是否显示侧边栏 Logo          | `true`                                        |
| `VITE_DYNAMIC_TITLE`   | 是否使用动态标题              | `false`                                       |

## 快速开始

### 环境要求

- Node.js >= 20
- pnpm >= 9

### 安装

```bash
pnpm install
```

### 开发

```bash
pnpm dev
```

### 构建

```bash
pnpm build
```

### 预览

```bash
pnpm preview
```

### 其他命令

```bash
# 类型检查
pnpm typecheck

# 代码检查 + 修复
pnpm lint

# 代码格式化
pnpm format

# 交互式 Git 提交
pnpm commit
```

## 内置工具库

| 库                  | 用途                                |
| ------------------- | ----------------------------------- |
| `axios`             | HTTP 请求                           |
| `dayjs`             | 日期处理                            |
| `clsx`              | 条件 className 拼接                 |
| `es-toolkit`        | 轻量 lodash 替代（tree-shake 友好） |
| `zustand`           | 轻量状态管理                        |
| `antd`              | UI 组件库                           |
| `react-router-dom`  | 路由管理                            |
| `js-cookie`         | Cookie 操作                         |
| `nprogress`         | 页面加载进度条                      |

## 许可证

[MIT](https://opensource.org/licenses/MIT)
