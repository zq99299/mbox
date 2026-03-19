[powered-image]: https://img.shields.io/badge/Powered%20by-Extension.js-0971fe
[powered-url]: https://extension.js.org

![Powered by Extension.js][powered-image]

# Vue 新标签页示例

你将看到：一个使用 Vue 渲染的自定义新标签页。

工作原理：扩展会覆盖新标签页并加载一个小型 Vue 应用，你可以对其进行扩展。

## 安装

```bash
npx extension@latest create <项目名称> --template new-vue
cd <项目名称>
npm install
```

## 命令

### dev

以开发模式运行扩展，启用监视模式。

```bash
npm run dev
```

### build

为生产环境构建扩展。

```bash
npm run build
```

### start

构建并在浏览器中启动扩展。

```bash
npm run start
```

### preview

在浏览器中预览扩展。

```bash
npm run preview
```

## 浏览器目标

默认浏览器是 Chromium。你可以明确指定 Chrome、Edge 或 Firefox：

```bash
# Chromium（默认）
npm run dev

# Chrome
npm run dev -- --browser=chrome

# Edge
npm run dev -- --browser=edge

# Firefox
npm run dev -- --browser=firefox
```

## 开发工作流程

### 1. 启动开发服务器

```bash
npm run dev
```

这将启动开发服务器并启用监视模式，这意味着你对代码所做的任何更改都会自动重新编译。

### 2. 在 Chrome 中加载扩展

1. 打开 Chrome 并导航到 `chrome://extensions/`
2. 启用「开发者模式」（右上角的切换开关）
3. 点击「加载已解压的扩展程序」按钮
4. 选择项目目录中的 `dist/chrome` 文件夹
5. 扩展现在应该出现在你的扩展列表中

### 3. 测试扩展

- 打开新标签页查看自定义新标签页
- 对代码进行更改（例如，修改 `src/newtab/NewTabApp.vue`）
- 更改应该会自动反映在浏览器中

### 4. 构建生产版本

当你准备好为生产环境构建扩展时：

```bash
npm run build
```

这将在 `dist` 目录中创建一个生产就绪的构建。

## 了解更多

在 [Extension.js 文档](https://extension.js.org) 中了解更多信息。

## 项目目录结构

```
mbox/
├── pages/                      # 非 manifest 声明的 HTML 文件
│   └── tools/
│       └── mbox-json.html    # JSON 格式化工具页面
├── public/                    # 公共资源文件
│   └── screenshot.png          # 项目截图
├── src/                       # 源代码目录
│   ├── assets/                # 资源文件
│   │   ├── css/             # 全局样式文件
│   │   │   ├── animate.min.css
│   │   │   └── mbox-global.css
│   │   └── images/          # 图片资源
│   │       └── icon.png
│   ├── newtab/               # 新标签页相关
│   │   ├── NewTabApp.vue   # 新标签页 Vue 组件
│   │   ├── index.html       # 新标签页 HTML 入口
│   │   ├── scripts.ts       # 新标签页脚本
│   │   └── styles.css       # 新标签页样式
│   ├── popup/                # 扩展弹出页面
│   │   ├── PopupApp.vue     # 弹出页面 Vue 组件
│   │   ├── index.html       # 弹出页面 HTML 入口
│   │   └── scripts.ts       # 弹出页面脚本
│   ├── tools/                # 工具页面
│   │   └── mbox-json/      # JSON 格式化工具
│   │       ├── JsonFormatApp.vue    # 主应用组件
│   │       ├── JsonTree.vue         # JSON 树组件
│   │       ├── JsonTreeNode.vue      # JSON 树节点组件
│   │       ├── scripts.ts          # 工具入口脚本
│   │       └── styles.css          # 工具样式
│   ├── background.js          # 后台脚本
│   └── manifest.json          # 扩展清单文件
├── 原始代码/                # 原始代码备份
│   ├── assets/
│   ├── background/
│   ├── options/
│   ├── tools/
│   ├── README.md
│   └── manifest.json
├── .gitignore
├── README.md                  # 项目说明文档
├── extension.config.js         # Extension.js 配置文件
├── package.json              # Node.js 项目配置
├── template.spec.ts          # TypeScript 模板规范
└── tsconfig.json            # TypeScript 配置
```

### 目录说明

#### 核心目录

- **`src/`** - 主要源代码目录
  - **`popup/`** - 扩展点击图标后显示的弹出页面
  - **`newtab/`** - 新标签页内容
  - **`tools/`** - 各种工具页面（如 JSON 格式化工具）
  - **`assets/`** - 全局资源文件（CSS、图片等）
  - **`background.js`** - 后台脚本，处理扩展的后台逻辑
  - **`manifest.json`** - 扩展配置文件，定义权限、页面等

- **`pages/`** - 存放非 manifest 声明的 HTML 文件
  - 这些页面可以通过 URL 直接访问
  - 适用于独立工具页面（如 JSON 格式化工具）

- **`public/`** - 静态资源文件
  - 会被直接复制到构建输出目录
  - 适用于不需要处理的静态文件

#### 配置文件

- **`extension.config.js`** - Extension.js 框架配置
- **`package.json`** - Node.js 项目依赖和脚本配置
- **`tsconfig.json`** - TypeScript 编译配置
- **`template.spec.ts`** - TypeScript 模板规范

#### 备份目录

- **`原始代码/`** - 原始代码备份
  - 用于参考和对比
  - 不参与构建过程

### 开发规范

1. **Vue 组件开发**
   - 所有 Vue 组件使用 `.vue` 文件扩展名
   - 组件命名使用 PascalCase（如 `JsonFormatApp.vue`）
   - 组件文件放在对应功能目录下

2. **样式管理**
   - 全局样式放在 `src/assets/css/` 目录
   - 工具特定样式放在工具目录下的 `styles.css`
   - 使用 CSS 变量定义主题和颜色

3. **页面结构**
   - `popup/` - 扩展弹出页面
   - `newtab/` - 新标签页
   - `pages/` - 独立工具页面（通过 URL 访问）

4. **TypeScript 使用**
   - 脚本文件使用 `.ts` 扩展名
   - 配置文件使用 TypeScript 编写
   - 享受类型安全和更好的开发体验

## 工具列表
### JSON 格式化工具
JSON 格式化使用开源 https://github.com/leezng/vue-json-pretty/blob/dev/README.zh_CN.md 实现