# Tooltip 组件

> **创建日期**：2026-05-10
> **最后更新**：2026-05-11

## 概述

Tooltip 是一个通用提示组件，支持包裹模式和图标模式两种使用方式。采用单例共享 Tooltip 模式，全局只有 1 个 DOM 元素，所有实例共享，避免大量使用时产生冗余 DOM。具有视口边界检测、方向自动翻转、箭头气泡效果等功能，适用于信息提示、操作引导等场景。

## 功能特性

- ✅ 包裹模式：用 Tooltip 包裹任意元素，悬停显示提示
- ✅ 图标模式：通过 icon prop 或 #icon slot 渲染图标触发器
- ✅ 四个方向：top / bottom / left / right
- ✅ 视口边界检测，空间不足时自动翻转方向
- ✅ 箭头气泡效果，视觉上与触发元素关联
- ✅ 延迟显示（默认 200ms），避免误触发
- ✅ 单例共享 Tooltip：全局只有 1 个 DOM 元素，所有实例共享，0 闲置 DOM
- ✅ 懒创建：共享 DOM 元素在首次使用时才创建
- ✅ 自定义内容样式（contentClass / contentStyle）
- ✅ #content slot 支持富文本内容
- ✅ 使用全局 CSS 变量，自动适配深色/浅色主题
- ✅ `.tooltip-wrapper` 默认 `display: inline-block`，行内使用不换行

## 组件位置

```
src/components/Tooltip/
├── index.vue          # 组件本体
├── types.ts           # 类型定义
└── tooltipManager.ts  # 单例管理器（共享 DOM 元素、定位计算）
```

## 架构设计

### 单例共享 Tooltip 模式

组件采用单例共享模式，这是 Element Plus、Ant Design Vue 等主流 UI 库的做法：

- **全局只有 1 个 `.app-tooltip-content` DOM 元素**，所有 Tooltip 实例共享
- 触发 hover 时，将内容写入共享元素并定位到触发元素旁边
- 离开时隐藏共享元素
- 共享 DOM 元素**懒创建**，首次调用 `show()` 时才创建并挂载到 body

**优势**：
- 0 闲置 DOM：无论页面有多少个 Tooltip 组件，body 中始终只有 1 个共享元素
- 避免在 `v-for` 循环等场景中提前生成大量 DOM 元素
- 内存占用最小化

### 职责划分

| 模块 | 职责 |
|------|------|
| `index.vue` | 渲染触发区域（wrapper + icon），监听鼠标事件，调用 manager |
| `tooltipManager.ts` | 管理共享 DOM 元素的创建/销毁、内容写入、定位计算、显示/隐藏 |
| `types.ts` | 类型定义（TooltipPlacement、TooltipProps） |

## Props

| 属性 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| content | string | 否 | - | 提示内容（纯文本，可被 #content slot 覆盖） |
| placement | TooltipPlacement | 否 | 'top' | 提示方向：'top'、'bottom'、'left'、'right' |
| delay | number | 否 | 200 | 延迟显示时间（ms） |
| icon | string | 否 | - | 触发图标，传入字符串则渲染为图标触发器（如 "ℹ️"、"❓"）。不传则使用包裹模式，也可通过 #icon slot 自定义 |
| contentClass | string | 否 | - | 提示框自定义 class |
| contentStyle | Record<string, string> | 否 | - | 提示框自定义 style |

## Types

### TooltipPlacement

提示方向类型：

```typescript
type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';
```

### TooltipProps

组件 Props 接口：

```typescript
interface TooltipProps {
  content?: string;                          // 提示内容
  placement?: TooltipPlacement;              // 提示方向
  delay?: number;                            // 延迟显示时间（ms）
  icon?: string;                             // 触发图标
  contentClass?: string;                     // 提示框自定义 class
  contentStyle?: Record<string, string>;     // 提示框自定义 style
}
```

### ShowOptions（tooltipManager 内部接口）

`tooltipManager.show()` 方法的配置选项：

```typescript
interface ShowOptions {
  content?: string;                          // 提示内容（纯文本）
  placement?: TooltipPlacement;              // 提示方向，默认 top
  contentClass?: string;                     // 提示框自定义 class
  contentStyle?: Record<string, string>;     // 提示框自定义 style
  delay?: number;                            // 延迟显示时间（ms），默认 200
}
```

## Slots

| 插槽名 | 说明 |
|--------|------|
| default | 包裹模式下的触发元素（当 icon 和 #icon slot 均未传入时生效） |
| icon | 自定义图标触发器（优先级高于 icon prop） |
| content | 自定义提示内容（优先级高于 content prop，支持富文本） |

## Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| show | - | 提示框显示时触发 |
| hide | - | 提示框隐藏时触发 |

## 使用示例

### 包裹模式（基础用法）

用 Tooltip 包裹任意元素，悬停时显示提示：

```vue
<template>
  <Tooltip content="这是一段提示文字">
    <span>悬停查看提示</span>
  </Tooltip>
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>
```

### 图标模式（icon prop）

传入 icon 字符串，渲染为图标触发器，适合在行内使用：

```vue
<template>
  <Tooltip content="从日志中提取的名称，状态栏显示历史记录关联名称" icon="ℹ️" />
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>
```

### 自定义图标（#icon slot）

通过 #icon slot 渲染自定义图标组件：

```vue
<template>
  <Tooltip content="点击查看详情">
    <template #icon>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
      </svg>
    </template>
  </Tooltip>
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>
```

### 自定义内容（#content slot）

通过 #content slot 渲染富文本提示内容：

```vue
<template>
  <Tooltip icon="❓">
    <template #content>
      <div>
        <strong>提示标题</strong>
        <p>支持多行富文本内容</p>
        <ul>
          <li>第一项</li>
          <li>第二项</li>
        </ul>
      </div>
    </template>
  </Tooltip>
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>
```

### 自定义方向

通过 placement 指定提示方向：

```vue
<template>
  <Tooltip content="上方提示" placement="top" icon="⬆️" />
  <Tooltip content="下方提示" placement="bottom" icon="⬇️" />
  <Tooltip content="左侧提示" placement="left" icon="⬅️" />
  <Tooltip content="右侧提示" placement="right" icon="➡️" />
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>
```

### 自定义样式

通过 contentClass 和 contentStyle 自定义提示框样式：

```vue
<template>
  <Tooltip
    content="自定义样式的提示"
    icon="🎨"
    content-class="my-tooltip"
    :content-style="{ maxWidth: '300px', whiteSpace: 'normal' }"
  />
</template>

<script setup lang="ts">
import Tooltip from '@/components/Tooltip/index.vue';
</script>

<style>
.my-tooltip {
  font-weight: bold;
  color: #1890ff;
}
</style>
```

## 样式说明

### CSS 变量

组件使用全局 CSS 变量，自动适配主题：

| 变量 | 用途 |
|------|------|
| `--text-primary` | 提示文字颜色 |
| `--bg-card` | 提示框背景色、箭头颜色 |
| `--border-light` | 边框颜色 |
| `--radius-sm` | 圆角大小 |
| `--shadow-md` | 阴影效果 |
| `--arrow-offset-x` | 箭头水平偏移（top/bottom 方向，动态计算） |
| `--arrow-offset-y` | 箭头垂直偏移（left/right 方向，动态计算） |

### tooltip-wrapper 样式

`.tooltip-wrapper` 默认设置 `display: inline-block`，确保在行内使用时不会换行。如果包裹模式下需要块级布局，可通过外部样式覆盖。

### 箭头气泡效果

提示框使用 CSS 伪元素 `::after` 实现箭头气泡效果，原理是通过 `border` 技巧绘制三角形箭头：

- 箭头大小：5px（通过 `border: 5px solid transparent` 控制）
- 箭头颜色跟随 `--bg-card` 变量，与提示框背景色一致
- 每个方向的箭头位置通过对应的 `.tooltip-top`、`.tooltip-bottom`、`.tooltip-left`、`.tooltip-right` 类名控制
- 箭头位置通过 CSS 自定义属性 `--arrow-offset-x` / `--arrow-offset-y` 动态计算，始终指向触发元素中心
- 当提示框因视口边界修正被偏移时，箭头会自动跟踪触发元素位置，不会指向空白区域

### 深色主题

组件自动支持深色主题，无需额外配置。CSS 变量会根据 `body.dark` 类自动切换。

## 注意事项

### 1. 包裹模式 vs 图标模式

- **包裹模式**：不传 icon 和 #icon slot 时生效，Tooltip 包裹 default slot 中的元素
- **图标模式**：传入 icon prop 或使用 #icon slot 时生效，渲染独立的图标触发器

### 2. 单例共享模式

提示框内容通过 `tooltipManager` 管理全局唯一的 DOM 元素，这意味着：
- 无论页面有多少个 Tooltip 组件，body 中始终只有 1 个 `.app-tooltip-content` 元素
- 共享元素在首次使用时懒创建，不会在页面加载时提前生成
- 同一时间只能显示一个提示框，鼠标移入新触发元素时会自动替换内容
- 提示框不会被父容器的 `overflow: hidden` 裁剪
- 提示框的 z-index 为 10000，确保在最上层显示
- 定位使用 `fixed` 定位，基于视口坐标计算

### 3. 视口边界检测

组件会自动检测提示框是否超出视口边界：
- 如果指定方向空间不足，会自动翻转到对侧方向
- 水平/垂直方向会自动修正偏移，确保提示框完全可见
- 箭头位置会随偏移动态调整，始终指向触发元素

### 4. 延迟显示

默认延迟 200ms 显示提示，避免鼠标快速划过时频繁触发。可通过 `delay` 属性调整：
- 设为 `0` 可立即显示
- 设为更大值可增加延迟

### 5. 自定义内容的 white-space

默认提示框设置了 `white-space: nowrap`，如果 #content slot 中的内容需要换行，需通过 contentStyle 覆盖：

```vue
<Tooltip :content-style="{ whiteSpace: 'normal', maxWidth: '300px' }">
  <template #content>
    <p>这段文字较长，需要换行显示</p>
  </template>
</Tooltip>
```

### 6. 类型导入

使用组件时，如需类型提示，导入类型定义：

```typescript
import Tooltip from '@/components/Tooltip/index.vue';
import type { TooltipProps, TooltipPlacement } from '@/components/Tooltip/types';
```

## 最佳实践

### 1. 窄小空间使用图标模式

在表格单元格、标签旁等空间有限的场景，使用图标模式：

```vue
<Tooltip content="状态栏显示历史记录关联名称" icon="ℹ️" />
```

### 2. 富文本提示使用 #content slot

当提示内容需要格式化（加粗、列表等）时，使用 #content slot：

```vue
<Tooltip icon="❓">
  <template #content>
    <div>
      <strong>操作说明</strong>
      <p>点击按钮执行操作</p>
    </div>
  </template>
</Tooltip>
```

### 3. 自定义图标使用 #icon slot

当需要使用项目中的图标组件而非 emoji 时，使用 #icon slot：

```vue
<Tooltip content="查看帮助文档">
  <template #icon>
    <HelpIcon />
  </template>
</Tooltip>
```

### 4. 合理设置延迟时间

- 通用场景：使用默认 200ms
- 重要提示：可设为 0 立即显示
- 密集区域：可增大到 300-500ms，避免误触发

### 5. v-for 中放心使用

由于采用单例共享模式，在 `v-for` 循环中使用 Tooltip 不会产生额外 DOM 开销：

```vue
<template>
  <div v-for="item in items" :key="item.id">
    <span>{{ item.label }}</span>
    <Tooltip :content="item.description" icon="ℹ️" />
  </div>
</template>
```

## 相关链接

- [组件开发规范](组件开发规范.md)
- [组件汇总文档](README.md)
- [CSS开发规范](../指南/CSS开发规范.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-05-11 | v1.1.0 | 重构为单例共享 Tooltip 模式，全局只有 1 个 DOM 元素；新增 tooltipManager.ts 管理器；修复 .tooltip-wrapper 默认 display: block 导致换行的问题 |
| 2026-05-10 | v1.0.0 | 初始创建，支持包裹/图标模式、四方向、边界检测、箭头气泡、自定义样式 |
