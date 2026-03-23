# mbox 我的工具箱

mbox 是一个基于 Vue 3 和 Extension.js 的浏览器扩展工具箱，为开发者提供实用的开发工具。

## 功能特性

- **JSON 格式化工具** - 高性能 JSON 格式化，支持语法高亮和错误检测
- **代码对比工具** - 智能对比代码差异，支持多语言语法高亮
- **响应式设计** - 适配不同屏幕尺寸
- **深色主题** - 支持浅色/深色主题切换
- **离线使用** - 无需网络连接

## 快速开始

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 加载扩展

1. 打开 Chrome 浏览器，访问 `chrome://extensions/`
2. 启用「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择项目目录中的 `dist/chrome` 文件夹

## 项目结构

```
mbox/
├── src/                    # 源代码
│   ├── components/         # 通用组件
│   ├── popup/             # 扩展弹出页面
│   ├── tools/             # 工具页面
│   ├── styles/            # 全局样式
│   └── background.js      # 后台脚本
├── docs/                  # 项目文档
├── public/                # 静态资源
└── package.json           # 项目配置
```

## 开发指南

详细的开发文档请查看 [docs/](docs/) 目录：

- [快速开始](docs/快速开始.md) - 详细的安装和开发指南
- [项目开发规范](docs/项目开发规范.md) - 开发规范和最佳实践
- [CSS 开发规范](docs/CSS开发规范.md) - 样式开发规范
- [工具文档](docs/工具文档/) - 工具使用文档
- [通用组件文档](docs/通用组件文档/) - 组件使用文档

## 技术栈

- **前端框架**：Vue 3
- **构建工具**：Extension.js
- **样式**：Sass (Dart Sass)
- **语言**：TypeScript
- **浏览器扩展**：Chrome Extension Manifest V3

## 常用命令

```bash
# 开发模式
npm run dev

# 生产构建
npm run build

# 启动扩展
npm run start

# 预览扩展
npm run preview
```

## 浏览器目标

默认使用 Chromium，可指定其他浏览器：

```bash
npm run dev -- --browser=chrome    # Chrome
npm run dev -- --browser=edge      # Edge
npm run dev -- --browser=firefox   # Firefox
```

## 贡献

欢迎贡献代码和功能建议！请遵循项目的开发规范。

## 许可证

MIT License
