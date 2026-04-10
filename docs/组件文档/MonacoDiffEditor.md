# MonacoDiffEditor 组件

> **创建日期**：2026-04-08
> **最后更新**： 2026-04-08

## 概述

MonacoDiffEditor 是基于 Monaco Editor 的差异对比编辑器组件，用于代码对比场景。支持双侧编辑、实时对比、配置动态更新等功能。

## 功能特性

- ✅ 双侧编辑器布局，原始代码和修改后代码并排显示
- ✅ 实时对比，自动高亮显示代码差异
- ✅ 多语言支持，支持 70+ 种编程语言的语法高亮
- ✅ 主题切换，支持浅色/深色主题自动切换
- ✅ 格式化支持, 内置代码格式化功能
- ✅ 配置动态更新, 支持运行时更新编辑器配置
- ✅ 自动布局, 自动适应容器大小变化
- ✅ 折叠未改变区域, 可折叠显示未修改的代码块

## 组件位置
```
src/components/MonacoDiffEditor/
└── index.vue       # 组件本体
```

## Props

### originalValue
- **类型**：`string`
- **是否必需**：是
- **默认值**：无
- **说明**：原始代码内容（旧代码）

### modifiedValue
- **类型**：`string`
- **是否必需**： 是
- **默认值**：无
- **说明**：修改后代码内容（新代码）

### language
- **类型**：`string`
- **是否必需**： 否
- **默认值**：`'json'`
- **说明**：编程语言类型，支持所有 Monaco Editor 支持的语言

### theme
- **类型**：`'vs' | 'vs-dark' | 'hc-black' | 'hc-light'`
- **是否必需**： 否
- **默认值**：`'vs-dark'`
- **说明**：编辑器主题

### options
- **类型**：`monaco.editor.IDiffEditorConstructionOptions`
- **是否必需**： 否
- **默认值**： `{}`
- **说明**：Monaco 编辑器配置选项，可覆盖默认配置

## Methods
### formatOriginal()
格式化原始代码（左侧）。
**返回值**：`boolean` - 是否格式化成功
**说明**：利用 Monaco Editor 内置的格式化能力，支持 JSON、JavaScript、TypeScript、HTML、CSS 等语言
### formatModified()
格式化修改代码（右侧）。
**返回值**：`boolean` - 是否格式化成功
**说明**：利用 Monaco Editor 内置的格式化能力,支持 JSON、JavaScript、TypeScript、HTML、CSS 等语言
## Events
### update:originalValue
- **参数**：`value: string` - 更新后的原始代码
- **说明**：原始编辑器内容变化时触发
### update:modifiedValue
- **参数**：`value: string` - 更新后的修改代码
- **说明**：修改编辑器内容变化时触发
## 使用示例
### 基础使用
```vue
<template>
  <MonacoDiffEditor
    ref="editorRef"
    v-model:original-value="oldCode"
    v-model:modified-value="newCode"
    :language="language"
    :theme="theme"
    :options="editorOptions"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import MonacoDiffEditor from '../../components/MonacoDiffEditor/index.vue';
const editorRef = ref<InstanceType<typeof MonacoDiffEditor> | null>(null);
const oldCode = ref('');
const newCode = ref('');
const language = ref('javascript');
const theme = ref<'vs' | 'vs-dark'>('vs-dark');
const editorOptions = ref({
  fontSize: 14,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: true },
  folding: true,
});
const formatLeft = () => {
  const success = editorRef.value?.formatOriginal();
  if (success) {
    console.log('格式化成功');
  }
};
const formatRight = () => {
  const success = editorRef.value?.formatModified();
  if (success) {
    console.log('格式化成功');
  }
};
</script>
```
### 与 Store 配合使用
```vue
<template>
  <MonacoDiffEditor
    v-model:original-value="codeDiffStore.oldCode"
    v-model:modified-value="codeDiffStore.newCode"
    :language="codeDiffStore.selectedLanguage"
    :theme="themeStore.theme === 'dark' ? 'vs-dark' : 'vs'"
    :options="codeDiffStore.editorOptions"
  />
</template>
<script setup lang="ts">
import { useCodeDiffStore } from '../../stores/codeDiffStore';
import { useThemeStore } from '../../stores/themeStore';
import MonacoDiffEditor from '../../components/MonacoDiffEditor/index.vue';
const codeDiffStore = useCodeDiffStore();
const themeStore = useThemeStore();
</script>
```
### 自定义配置
```vue
<template>
  <MonacoDiffEditor
    v-model:original-value="original"
    v-model:modified-value="modified"
    language="typescript"
    theme="vs-dark"
    :options="customOptions"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import MonacoDiffEditor from '../../components/MonacoDiffEditor/index.vue';
const original = ref('const old = "value";');
const modified = ref('const new = "value";');
const customOptions = ref({
  fontSize: 16,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: false },
  folding: true,
  renderSideBySide: true,
  enableSplitViewResizing: true,
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  hideUnchangedRegions: { enabled: true },
});
</script>
```
## 默认配置
组件内置以下默认配置：
```typescript
const defaultOptions = {
  readOnly: false,
  originalEditable: true,
  automaticLayout: true,
  renderSideBySide: true,
  fontSize: 14,
  lineNumbers: 'on',
  wordWrap: 'on',
  minimap: { enabled: true },
  renderIndicators: true,
  folding: true,
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  hideUnchangedRegions: { enabled: true },
  renderOverviewRuler: true,
  enableSplitViewResizing: true,
};
```
## 注意事项
### 0. worker 处理
想要使用本组件，需要确保：
- 已正确引入 Monaco Editor 库
- 配置了正确的 Worker 路径：extension.config.js，webpack 下使用 monaco-editor-webpack-plugin 对 Worker 进行打包
- 初始化 worker：src\utils\monaco-env.ts
### 1. 性能优化
- 使用 `automaticLayout: true` 自动适应容器大小
- 避免频繁更新 `options` 对象
- 大文件时考虑禁用 `minimap`
### 2. 语言支持
部分语言需要额外的 Worker 支持
- JSON、JavaScript、TypeScript、CSS、HTML 有专用 Worker
- 其他语言使用通用 Worker，仅提供基础语法高亮
### 3. 主题切换
切换主题时需要确保：
- 全局 CSS 变量已正确设置
- Monaco 主题与系统主题同步
### 4. 格式化功能
格式化功能依赖语言支持
- JSON、JavaScript、TypeScript、HTML、CSS 等语言支持良好
- 其他语言可能不支持格式化
### 5. 内存管理
组件卸载时会自动清理资源
- 编辑器实例会被销毁
- 模型会被销毁
## 更新日志
| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-08 | v1.0.0 | 初始创建 |
## 相关链接
- [Monaco Editor 官方文档](https://microsoft.github.io/monaco-editor/)
- [组件开发规范](组件开发规范.md)
- [MonacoEditor 组件](./MonacoEditor.md)
