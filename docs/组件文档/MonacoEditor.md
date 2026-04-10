# MonacoEditor 组件

> **创建日期**：2026-04-08
> **最后更新**：2026-04-08

## 概述

MonacoEditor 是基于 Monaco Editor 的单编辑器组件，用于代码编辑场景。支持多语言语法高亮、主题切换、配置动态更新等功能。

## 功能特性

- ✅ 多语言支持，支持 70+ 种编程语言的语法高亮
- ✅ 主题切换，支持浅色/深色主题自动切换
- ✅ 只读模式, 支持只读模式展示代码
- ✅ 配置动态更新, 支持运行时更新编辑器配置
- ✅ 自动布局, 自动适应容器大小变化
- ✅ 双向绑定, 支持 v-model 双向绑定

## 组件位置

```
src/components/MonacoEditor/
└── index.vue       # 组件本体
```

## Props

### value
- **类型**：`string`
- **是否必需**：是
- **默认值**：无
- **说明**：编辑器内容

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

### readOnly
- **类型**：`boolean`
- **是否必需**： 否
- **默认值**：`false`
- **说明**：是否只读模式

### options
- **类型**：`monaco.editor.IStandaloneEditorConstructionOptions`
- **是否必需**： 否
- **默认值**：`{}`
- **说明**：Monaco 编辑器配置选项,可覆盖默认配置

## Events

### update:value
- **参数**：`value: string` - 更新后的内容
- **说明**：编辑器内容变化时触发
## 使用示例
### 基础使用
```vue
<template>
  <MonacoEditor
    ref="editorRef"
    v-model="code"
    :language="language"
    :theme="theme"
    :options="editorOptions"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import MonacoEditor from '../../components/MonacoEditor/index.vue';
const editorRef = ref<InstanceType<typeof MonacoEditor> | null>(null);
const code = ref('');
const language = ref('javascript');
const theme = ref<'vs' | 'vs-dark'>('vs-dark');
const editorOptions = ref({
  fontSize: 14,
  lineNumbers: 'on',
  minimap: { enabled: false },
});
</script>
```
### 只读模式
```vue
<template>
  <MonacoEditor
    v-model="code"
    language="json"
    theme="vs-dark"
    :read-only="true"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import MonacoEditor from '../../components/MonacoEditor/index.vue';
const code = ref('{ "name": "example" }');
</script>
```
### 自定义配置
```vue
<template>
  <MonacoEditor
    v-model="code"
    language="typescript"
    theme="vs-dark"
    :options="customOptions"
  />
</template>
<script setup lang="ts">
import { ref } from 'vue';
import MonacoEditor from '../../components/MonacoEditor/index.vue';
const code = ref('const greeting: string = "Hello, World!";');
const customOptions = ref({
  fontSize: 16,
  lineNumbers: 'on',
  minimap: { enabled: true },
  wordWrap: 'on',
  folding: true,
  scrollBeyondLastLine: false,
});
</script>
```
## 默认配置

组件内置以下默认配置：
```typescript
const defaultOptions = {
  automaticLayout: true,
  minimap: { enabled: false },
  lineNumbers: 'on',
};
```
## 注意事项
### 1. 性能优化
- 使用 `automaticLayout: true` 自动适应容器大小
- 避免频繁更新 `options` 对象
- 大文件时考虑禁用 `minimap`
### 2. 语言支持
部分语言需要额外的 Worker 支持
- JSON、JavaScript、TypeScript、CSS、HTML 有专用 Worker
- 其他语言使用通用 Worker，仅提供基础语法高亮
### 3. 主题切换
切换主题时需要确保
- 全局 CSS 变量已正确设置
- Monaco 主题与系统主题同步
### 4. 只读模式
只读模式下
- 用户无法编辑内容
- 仍可选择和复制代码
- 语法高亮正常工作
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
- [MonacoDiffEditor 组件](./MonacoDiffEditor.md)
