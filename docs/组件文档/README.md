# 通用组件文档

> **创建日期**：2026-04-08
> **最后更新**：2026-05-10

本文档汇总了 mbox 项目中所有可复用的通用组件，提供快速导航和基础使用规范。

## 组件列表

| 组件名称 | 功能描述 | 文档链接 |
|---------|---------|---------|
| CollapsePanel | 折叠面板组件，支持独立/分组使用、多选/手风琴模式 | [查看文档](CollapsePanel.md) |
| DropdownMenu | 下拉菜单组件，支持点击和悬停触发 | [查看文档](DropdownMenu.md) |
| EditableLabel | 可编辑标签组件，支持跑马灯效果 | [查看文档](EditableLabel.md) |
| MonacoDiffEditor | Monaco Diff 编辑器组件，用于代码对比 | [查看文档](MonacoDiffEditor.md) |
| MonacoEditor | Monaco 单编辑器组件，用于代码编辑 | [查看文档](MonacoEditor.md) |
| ResponsiveButtonGroup | 响应式按钮组组件，自动适配不同屏幕尺寸 | [查看文档](ResponsiveButtonGroup.md) |
| ToastContainer | 全局 Toast 通知系统，支持多种通知类型 | [查看文档](ToastContainer.md) |
| Tooltip | 提示组件，支持包裹/图标模式、箭头气泡、边界检测 | [查看文档](Tooltip.md) |
| WhatsNew | 更新日志弹窗组件，展示版本更新内容 | [查看文档](WhatsNew.md) |

## 组件使用规范

### 1. 组件位置

所有通用组件存放在 `src/components/` 目录下。

### 2. 组件引入

```vue
<script setup lang="ts">
import ComponentName from '@/components/ComponentName/index.vue';
</script>
```

### 3. 组件使用

```vue
<template>
  <component-name ref="componentRef" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ComponentName from '@/components/ComponentName/index.vue';

const componentRef = ref<InstanceType<typeof ComponentName> | null>(null);

// 调用组件方法
const handleAction = () => {
  componentRef.value?.methodName();
};
</script>
```

### 4. 样式规范

- 组件内部样式使用 `<style lang="scss" scoped>`
- 使用全局 CSS 变量（`--bg-*`、`--text-*`、`--accent` 等）
- 自动适配深色/浅色主题

## 添加新组件

当添加新的通用组件时，请：

1. 在 `src/components/` 目录下创建组件文件夹
2. 在 `docs/组件文档/` 目录下创建对应的文档
3. 更新本文档的组件列表
4. 确保组件包含完整的使用示例和 API 说明

## 文档规范

每个组件文档应包含：

- **元数据**：创建日期、最后更新日期
- **概述**：组件功能简介
- **功能特性**：核心功能列表
- **Props**：属性说明表格
- **Methods**：方法说明（如有）
- **Events**：事件说明（如有）
- **使用示例**：完整代码示例
- **注意事项**：使用注意点
- **更新日志**：版本更新记录

## 相关文档

- [组件开发规范](组件开发规范.md) - 详细的组件开发规范
- [开发指南](../指南/) - 开发指南
- [CSS开发规范](../指南/CSS开发规范.md) - 样式开发规范

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-05-10 | v1.4.0 | 新增 CollapsePanel 组件文档 |
| 2026-05-10 | v1.3.0 | 新增 Tooltip 组件文档 |
| 2026-04-11 | v1.2.0 | 新增 DropdownMenu 组件文档 |
| 2026-04-08 | v1.1.0 | 重构为索引页面，新增 EditableLabel、MonacoDiffEditor、MonacoEditor 文档 |
| 2026-04-08 | v1.0.0 | 初始创建 |
