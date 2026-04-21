# Extension.js 配置规范

本文档定义了 mbox 项目的 Extension.js 配置规范。

## extension.config.js 配置文件

`extension.config.js` 是 Extension.js 框架的核心配置文件，用于配置浏览器目标和构建选项。

## 基本配置

```javascript
/** @type {import('extension').FileConfig} */
// Extension.js uses a fresh profile on every run.
// Prefer that default? Remove the profile config below.
const profile = (name) => `./dist/extension-profile-${name}`

export default {
  browser: {
    chrome: {profile: profile('chrome')},
    chromium: {profile: profile('chromium')},
    edge: {profile: profile('edge')},
    firefox: {profile: profile('firefox')},
    'chromium-based': {profile: profile('chromium-based')},
    'gecko-based': {profile: profile('gecko-based')}
  }
}
```

## 配置说明

### browser 配置

配置不同浏览器的构建选项：

- **`chrome`** - Chrome 浏览器配置
- **`chromium`** - Chromium 浏览器配置（默认）
- **`edge`** - Edge 浏览器配置
- **`firefox`** - Firefox 浏览器配置
- **`chromium-based`** - 基于 Chromium 的浏览器通用配置
- **`gecko-based`** - 基于 Gecko 的浏览器通用配置

### profile 配置

每个浏览器可以配置独立的 profile 路径：

```javascript
const profile = (name) => `./dist/extension-profile-${name}`
```

这样可以为每个浏览器维护独立的配置文件，避免不同浏览器之间的配置冲突。

## 使用不同的浏览器

在开发或构建时指定浏览器：

```bash
# Chrome
npm run dev -- --browser=chrome
npm run build -- --browser=chrome

# Edge
npm run dev -- --browser=edge
npm run build -- --browser=edge

# Firefox
npm run dev -- --browser=firefox
npm run build -- --browser=firefox

# Chromium（默认）
npm run dev
npm run build
```

## pages 目录

`pages/` 目录用于存放非 manifest 声明的 HTML 文件：

### 目录结构

```
pages/
└── tools/
    ├── mbox-json.html        # JSON 格式化工具页面
    └── mbox-code-diff.html  # 代码对比工具页面
```

### 使用场景

- 独立工具页面，需要通过 URL 直接访问
- 不需要在 manifest.json 中声明的页面
- 页面会自动复制到构建输出目录

### 访问方式

构建完成后，可以通过以下方式访问：

```bash
# Chrome
chrome-extension://<extension-id>/tools/mbox-json.html

# Firefox
moz-extension://<extension-id>/tools/mbox-json.html
```

## manifest.json 配置

`manifest.json` 是浏览器扩展的配置文件，定义了扩展的基本信息、权限和页面。

### 基本配置

```json
{
  "manifest_version": 3,
  "name": "mbox 我的工具箱",
  "version": "1.0.0",
  "description": "我的工具箱",
  "permissions": [],
  "action": {
    "default_popup": "popup/index.html"
  },
  "background": {
    "service_worker": "background.js"
  }
}
```

### 常用配置项

- **`manifest_version`** - Manifest 版本（推荐使用 V3）
- **`name`** - 扩展名称
- **`version`** - 扩展版本号
- **`description`** - 扩展描述
- **`permissions`** - 扩展所需的权限
- **`action`** - 扩展图标点击后的行为
- **`background`** - 后台脚本配置
- **`content_scripts`** - 内容脚本配置
- **`icons`** - 扩展图标配置

## TypeScript 配置

### tsconfig.json

TypeScript 编译配置文件：

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "esnext",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "noImplicitAny": false,
    "strictNullChecks": false
  },
  "vueCompilerOptions": {
    "target": 3,
    "strictTemplates": false
  },
  "include": ["extension-env.d.ts", "extension.config.js", "pages", "public", "src"],
  "exclude": ["node_modules", "dist"]
}
```

### template.spec.ts

TypeScript 模板规范文件，用于定义扩展的类型和接口：

```typescript
// 扩展配置接口
export interface ExtensionConfig {
  name: string
  version: string
  description: string
  permissions: string[]
}

// 工具配置接口
export interface ToolConfig {
  id: string
  name: string
  path: string
  description: string
}
```

## 构建输出

构建完成后，`dist` 目录结构如下：

```
dist/
├── chrome/                      # Chrome 扩展
│   ├── extension-profile-chrome/   # Chrome 配置文件
│   ├── manifest.json
│   ├── popup/
│   ├── tools/
│   └── ...
├── edge/                        # Edge 扩展
│   ├── extension-profile-edge/
│   └── ...
└── firefox/                     # Firefox 扩展
    ├── extension-profile-firefox/
    └── ...
```

## 相关资源

- [Extension.js 官方文档](https://extension.js.org/)
- [Chrome 扩展开发文档](https://developer.chrome.com/docs/extensions/)
- [Firefox 扩展开发文档](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)
