# mbox 我的工具箱

我的工具箱是一个 Vue 3 基于 Extension.js 的浏览器扩展，提供了一些常用的工具。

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
├── docs/                      # 项目文档目录
│   ├── README.md              # 通用组件汇总文档
│   ├── css 开发规范.md       # CSS/Sass 开发规范
│   └── components/           # 组件文档目录
│       ├── ToastContainer.md  # Toast 组件文档
│       └── ResponsiveButtonGroup.md  # 响应式按钮组组件文档
├── src/                       # 源代码目录
│   ├── styles/               # Sass 模块化样式目录
│   │   ├── variables.scss     # 设计令牌（颜色、字体、间距等）
│   │   ├── mixins.scss        # 混合宏（可复用的样式块）
│   │   ├── functions.scss     # 自定义 SCSS 函数
│   │   ├── reset.scss         # 浏览器样式重置
│   │   ├── global.scss        # 全局通用样式
│   │   └── index.scss         # 模块统一导出入口
│   ├── assets/                # 资源文件
│   │   └── images/          # 图片资源
│   │       └── icon.png
│   ├── components/            # 通用组件目录
│   │   ├── ResponsiveButtonGroup.vue  # 响应式按钮组组件
│   │   └── ToastContainer.vue        # Toast 通知组件
│   ├── newtab/               # 新标签页相关
│   │   ├── NewTabApp.vue   # 新标签页 Vue 组件
│   │   ├── index.html       # 新标签页 HTML 入口
│   │   └── scripts.ts       # 新标签页脚本
│   ├── popup/                # 扩展弹出页面
│   │   ├── PopupApp.vue     # 弹出页面 Vue 组件
│   │   ├── index.html       # 弹出页面 HTML 入口
│   │   └── scripts.ts       # 弹出页面脚本
│   ├── tools/                # 工具页面
│   │   └── mbox-json/      # JSON 格式化工具
│   │       ├── JsonFormatApp.vue    # 主应用组件
│   │       ├── JsonTree.vue         # JSON 树组件
│   │       ├── JsonTreeNode.vue      # JSON 树节点组件
│   │       ├── SettingsPanel.vue    # 设置面板组件
│   │       ├── JsonFormatApp.scss  # 工具样式
│   │       ├── SettingsPanel.scss  # 设置面板样式
│   │       └── scripts.ts          # 工具入口脚本
│   └── mbox-code-diff/    # 代码对比工具
│       ├── CodeDiffApp.vue     # 主应用组件
│       ├── CodeDiffApp.scss   # 工具样式
│       └── scripts.ts          # 工具入口脚本
│   ├── background.js          # 后台脚本
│   └── manifest.json          # 扩展清单文件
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
  - **`styles/`** - Sass 模块化样式目录
  - **`popup/`** - 扩展点击图标后显示的弹出页面
  - **`newtab/`** - 新标签页内容
  - **`tools/`** - 各种工具页面（如 JSON 格式化工具）
  - **`assets/`** - 全局资源文件（图片等）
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

### 开发规范

1. **Vue 组件开发**
   - 所有 Vue 组件使用 `.vue` 文件扩展名
   - 组件命名使用 PascalCase（如 `JsonFormatApp.vue`）
   - 组件文件放在对应功能目录下

2. **样式管理**
   - 全局样式放在 `src/styles/` 目录，采用模块化结构
   - 工具特定样式放在工具目录下的 `*.scss` 文件
   - 使用 Sass 模块化结构（variables.scss, mixins.scss, functions.scss, reset.scss, global.scss, index.scss）
   - 使用 CSS 变量定义主题和颜色
   - **优先使用全局 CSS 类**：如 `.btn`、`.btn-primary`、`.icon-btn` 等
   - 组件内部样式使用 `<style lang="scss" scoped>`，不污染全局样式
   - 使用 `@use 'index' as *;` 导入全局样式和变量

3. **全局 Sass 开发规范**
   - 全局样式目录：`src/styles/`
   - 定义了完整的浅色和深色主题变量（`:root` 和 `body.dark`）
   - 包含基础组件样式：按钮、输入框、卡片、滚动条等
   - **所有工具页面必须引入全局样式**：
     ```javascript
     import '../../styles/reset.scss';
     import '../../styles/global.scss';
     ```
   - 使用 CSS 变量而非硬编码颜色值
   - 变量命名规范：
     - 背景色：`--bg-*`（如 `--bg-page`、`--bg-card`）
     - 文字色：`--text-*`（如 `--text-primary`、`--text-secondary`）
     - 边框色：`--border-*`（如 `--border-light`、`--border-dark`）
     - 强调色：`--accent`、`--accent-hover`、`--accent-light`
     - 状态色：`--success`、`--danger`、`--warning`、`--info`

4. **组件样式使用规范**
   - **优先使用全局 CSS 类**：如 `.btn`、`.btn-primary`、`.icon-btn` 等
   - 组件特有样式才在组件内部定义
   - 使用 `<style lang="scss" scoped>` 确保样式隔离
   - 使用全局 CSS 变量，自动适配主题切换
   - 使用 SCSS 嵌套语法（`&` 选择器）优化代码结构
   - 避免重复定义已存在的全局样式

5. **通用组件开发**
   - 通用组件放在 `src/components/` 目录
   - 组件包含自己的 `<style lang="scss" scoped>` 样式
   - 通过 ref 调用组件方法：`this.$refs.componentRef?.methodName()`
   - 示例：`ToastContainer` 组件（全局 Toast 通知）

6. **页面结构**
   - `popup/` - 扩展弹出页面
   - `newtab/` - 新标签页
   - `pages/` - 独立工具页面（通过 URL 访问）

7. **TypeScript 使用**
   - 脚本文件使用 `.ts` 扩展名
   - 配置文件使用 TypeScript 编写
   - 享受类型安全和更好的开发体验

## 工具列表

### 通用组件

详细的组件文档请查看：[通用组件文档](docs/components/组件开发规范.md)

### JSON 格式化工具

JSON 格式化使用开源 https://github.com/leezng/vue-json-pretty/blob/dev/README.zh_CN.md 实现

### 代码对比工具

代码对比工具使用开源 https://github.com/ddzz/v-code-diff 实现，支持：
- 多语言代码对比（JSON、JavaScript、TypeScript、Python、Java、YAML、XML、纯文本）
- 并排对比和逐行对比两种模式
- 语法高亮显示
- 差异统计和可视化
