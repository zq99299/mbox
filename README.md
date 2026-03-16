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