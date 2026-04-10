# EditableLabel 组件

> **创建日期**：2026-04-08
> **最后更新**：2026-04-08

## 概述

EditableLabel 是一个可编辑标签组件，支持点击编辑、悬停显示编辑图标、超长文本跑马灯滚动显示等功能。适用于需要用户自定义标题的场景。

## 功能特性

- ✅ 点击编辑，点击标签进入编辑模式
- ✅ 悬停提示，悬停时显示编辑图标和虚线边框
- ✅ 跑马灯效果，超长文本自动滚动显示
- ✅ 滚动模式，支持悬停滚动和自动滚动两种模式
- ✅ 宽度限制，支持最小/最大宽度配置
- ✅ 双向绑定，支持 v-model 双向绑定

## 组件位置

```
src/components/EditableLabel/
└── index.vue       # 组件本体
```

## Props

### modelValue
- **类型**：`string`
- **是否必需**：是
- **默认值**：无
- **说明**：标签文本内容

### minWidth
- **类型**：`number`
- **是否必需**： 否
- **默认值**：`60`
- **说明**：最小宽度（px）

### maxWidth
- **类型**：`number`
- **是否必需**： 否
- **默认值**：`200`
- **说明**：最大宽度（px）

### scrollMode
- **类型**：`'hover' | 'auto'`
- **是否必需**： 否
- **默认值**：`'auto'`
- **说明**：滚动模式
  - `'hover'`：悬停时滚动
  - `'auto'`：自动滚动

### scrollSpeed
- **类型**：`number`
- **是否必需**： 否
- **默认值**：`15`
- **说明**：滚动周期（秒），值越大滚动越慢

## Events

### update:modelValue
- **参数**：`value: string` - 更新后的文本
- **说明**：标签文本变化时触发

## 使用示例

### 基础使用

```vue
<template>
  <EditableLabel v-model="title" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import EditableLabel from '@/components/EditableLabel/index.vue';

const title = ref('默认标题');
</script>
```

### 自定义宽度

```vue
<template>
  <EditableLabel
    v-model="title"
    :min-width="80"
    :max-width="300"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import EditableLabel from '@/components/EditableLabel/index.vue';

const title = ref('这是一个比较长的标题文本');
</script>
```

### 悬停滚动模式

```vue
<template>
  <EditableLabel
    v-model="title"
    scroll-mode="hover"
    :scroll-speed="10"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import EditableLabel from '@/components/EditableLabel/index.vue';

const title = ref('鼠标悬停时才会滚动的长标题');
</script>
```

### 与 Store 配合使用

```vue
<template>
  <EditableLabel v-model="codeDiffStore.leftPanelTitle" />
  <EditableLabel v-model="codeDiffStore.rightPanelTitle" />
</template>

<script setup lang="ts">
import { useCodeDiffStore } from '@/stores/codeDiffStore';
import EditableLabel from '@/components/EditableLabel/index.vue';

const codeDiffStore = useCodeDiffStore();
</script>
```

## 交互流程

```
默认状态：显示普通文本 "标题"
    ↓
鼠标悬停：显示虚线边框 + ✏️ 编辑图标
    ↓
点击：变成输入框，全选文本
    ↓
Enter / 失焦：保存并触发 update:modelValue
Esc：取消编辑，恢复原值
```

## 跑马灯原理

### 核心思路

通过复制一份文字，使用 CSS 动画实现无缝循环滚动：

```html
<span class="label-text">
  <span class="label-content">{{ modelValue }}</span>      <!-- 原文字 -->
  <span class="label-content">{{ modelValue }}</span>      <!-- 复制的文字 -->
</span>
```

### 动画原理

```scss
@keyframes marquee {
  0% {
    transform: translateX(0);      // 起始位置：显示第一份
  }
  100% {
    transform: translateX(-50%);   // 结束位置：向左移动 50%
  }
}
```

- 因为包含两份相同的文字，移动 50% 刚好让第一份完全离开，第二份到达起始位置
- 动画循环时回到 0%，形成无缝衔接

### 渐变遮罩

两端使用渐变遮罩，视觉效果更柔和：

```scss
mask-image: linear-gradient(
  to right,
  transparent,        // 左边透明
  black 8px,          // 8px 后开始显示
  black calc(100% - 8px),  // 右边 8px 前结束显示
  transparent         // 右边透明
);
```

## 注意事项

### 1. 溢出检测

组件在以下时机检测文本是否溢出：
- 组件挂载时
- 文本内容变化时

### 2. 编辑保存

- 按 `Enter` 键保存
- 点击外部区域（失焦）保存
- 按 `Esc` 键取消编辑

### 3. 空值处理

- 空字符串不会被保存
- 纯空格会被 trim 后判断

### 4. 性能考虑

- 使用 CSS 动画而非 JS 动画，性能更好
- 溢出检测频率低，不会造成性能问题

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-08 | v1.0.0 | 初始创建 |

## 相关链接

- [组件开发规范](组件开发规范.md)
- [CodeDiff 工具](../工具文档/mbox-code-diff.md)
