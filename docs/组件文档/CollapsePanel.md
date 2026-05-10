# CollapsePanel 组件

> **创建日期**：2026-05-10
> **最后更新**：2026-05-10

## 概述

CollapsePanel 是一个折叠面板组件，支持独立使用和分组使用两种模式。具有受控/非受控状态管理、手风琴/多选展开模式、无障碍键盘操作等功能，适用于内容折叠展示、配置面板、日志分段查看等场景。

## 功能特性

- ✅ 独立使用：通过 `defaultOpen` 或 `v-model:open` 控制展开状态
- ✅ 分组使用：配合 `CollapseGroup` 统一管理多个面板的展开行为
- ✅ 多选模式：`CollapseGroup` 的 `type="multiple"` 允许多个面板同时展开
- ✅ 手风琴模式：`CollapseGroup` 的 `type="single"` 同一时间只能展开一个面板
- ✅ 受控/非受控：支持 `v-model` 双向绑定和内部状态管理
- ✅ 自定义 header：通过 `#header` slot 自定义标题区域
- ✅ footer 支持：通过 `#footer` slot 添加底部内容
- ✅ 无障碍：支持 `aria-expanded`、`aria-controls`、键盘 Enter/Space 操作
- ✅ 禁用状态：支持面板级别和 Group 级别的禁用控制
- ✅ 使用全局 CSS 变量，自动适配深色/浅色主题

## 组件位置

```
src/components/CollapsePanel/
├── index.vue          # CollapsePanel 面板组件
├── CollapseGroup.vue  # CollapseGroup 分组组件
└── types.ts           # 类型定义
```

## Props

### CollapsePanel

| 属性 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| open | boolean | 否 | undefined | 受控模式下的展开状态，配合 `v-model:open` 使用 |
| defaultOpen | boolean | 否 | true | 非受控模式下的默认展开状态 |
| value | string | 否 | undefined | 在 CollapseGroup 中的唯一标识，用于 Group 管理展开状态 |
| disabled | boolean | 否 | false | 是否禁用折叠交互 |
| id | string | 否 | undefined | 面板根元素的 id 属性 |

### CollapseGroup

| 属性 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| modelValue | string[] | 否 | undefined | 受控模式下的展开面板 value 列表，配合 `v-model` 使用 |
| defaultValue | string[] | 否 | undefined | 非受控模式下的默认展开面板 value 列表 |
| type | 'single' \| 'multiple' | 否 | 'multiple' | 展开模式：multiple 允许多个同时展开，single 同一时间只能展开一个 |
| collapsible | boolean | 否 | true | single 模式下是否允许全部折叠（点击已展开的面板是否关闭它） |
| disabled | boolean | 否 | false | 是否禁用所有子面板的交互 |

## Types

### CollapseGroupType

展开模式类型：

```typescript
type CollapseGroupType = 'single' | 'multiple';
```

### CollapsePanelSlotProps

`#header` 插槽的 props：

```typescript
interface CollapsePanelSlotProps {
  open: boolean;        // 当前面板是否展开
  toggle: () => void;   // 切换展开/折叠的方法
}
```

### CollapsePanelContentSlotProps

`#default` 插槽的 props：

```typescript
interface CollapsePanelContentSlotProps {
  open: boolean;        // 当前面板是否展开
}
```

### CollapseGroupInject

Group 向 Panel 注入的上下文接口：

```typescript
interface CollapseGroupInject {
  type: CollapseGroupType;           // 展开模式
  collapsible: boolean;              // single 模式下是否允许全部折叠
  disabled: boolean;                 // 是否禁用所有子面板
  openItems: Ref<string[]>;          // 当前展开的面板 value 列表
  toggleItem: (value: string) => void; // 切换指定面板的展开/折叠状态
}
```

## Slots

### CollapsePanel

| 插槽名 | 说明 |
|--------|------|
| header | 标题区域，接收 `{ open, toggle }` 作为 slot props |
| default | 内容区域，接收 `{ open }` 作为 slot props |
| footer | 底部区域，接收 `{ open }` 作为 slot props（仅在传入时渲染） |

### CollapseGroup

| 插槽名 | 说明 |
|--------|------|
| default | 放置 CollapsePanel 子组件 |

## Events

### CollapsePanel

| 事件名 | 参数 | 说明 |
|--------|------|------|
| update:open | (value: boolean) | 展开/折叠状态变化时触发，用于 `v-model:open` |

### CollapseGroup

| 事件名 | 参数 | 说明 |
|--------|------|------|
| update:modelValue | (value: string[]) | 展开面板列表变化时触发，用于 `v-model` |

## 使用示例

### 独立使用（基础用法）

默认展开的面板，点击 header 切换折叠：

```vue
<template>
  <CollapsePanel>
    <template #header>
      <span>面板标题</span>
    </template>
    <template #default>
      <p>面板内容</p>
    </template>
  </CollapsePanel>
</template>

<script setup lang="ts">
import CollapsePanel from '@/components/CollapsePanel/index.vue';
</script>
```

### 默认折叠

通过 `defaultOpen` 控制初始状态：

```vue
<template>
  <CollapsePanel :default-open="false">
    <template #header>
      <span>默认折叠的面板</span>
    </template>
    <template #default>
      <p>面板内容</p>
    </template>
  </CollapsePanel>
</template>
```

### 受控模式（v-model:open）

通过 `v-model:open` 双向绑定展开状态：

```vue
<template>
  <CollapsePanel v-model:open="isOpen">
    <template #header="{ open }">
      <span>{{ open ? '展开' : '折叠' }}状态</span>
    </template>
    <template #default>
      <p>面板内容</p>
    </template>
  </CollapsePanel>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CollapsePanel from '@/components/CollapsePanel/index.vue';

const isOpen = ref(true);
</script>
```

### CollapseGroup 多选模式

多个面板可同时展开，通过 `v-model` 绑定展开面板的 value 列表：

```vue
<template>
  <CollapseGroup v-model="openItems" type="multiple">
    <CollapsePanel value="panel-1">
      <template #header><span>面板 1</span></template>
      <template #default><p>内容 1</p></template>
    </CollapsePanel>
    <CollapsePanel value="panel-2">
      <template #header><span>面板 2</span></template>
      <template #default><p>内容 2</p></template>
    </CollapsePanel>
    <CollapsePanel value="panel-3">
      <template #header><span>面板 3</span></template>
      <template #default><p>内容 3</p></template>
    </CollapsePanel>
  </CollapseGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CollapsePanel from '@/components/CollapsePanel/index.vue';
import CollapseGroup from '@/components/CollapsePanel/CollapseGroup.vue';

const openItems = ref<string[]>(['panel-1', 'panel-2']);
</script>
```

### CollapseGroup 手风琴模式

同一时间只能展开一个面板：

```vue
<template>
  <CollapseGroup v-model="openItems" type="single" :collapsible="true">
    <CollapsePanel value="a">
      <template #header><span>选项 A</span></template>
      <template #default><p>内容 A</p></template>
    </CollapsePanel>
    <CollapsePanel value="b">
      <template #header><span>选项 B</span></template>
      <template #default><p>内容 B</p></template>
    </CollapsePanel>
  </CollapseGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CollapsePanel from '@/components/CollapsePanel/index.vue';
import CollapseGroup from '@/components/CollapsePanel/CollapseGroup.vue';

const openItems = ref<string[]>(['a']);
</script>
```

### 自定义 header（带操作按钮）

在 header 中放置操作按钮，使用 `@click.stop` 阻止按钮点击触发面板折叠：

```vue
<template>
  <CollapsePanel v-model:open="isOpen">
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
        <span>📋 日志输入</span>
        <div>
          <button class="icon-btn" @click.stop="handleParse">🔍 解析</button>
          <button class="icon-btn" @click.stop="handleClear">🗑 清空</button>
        </div>
      </div>
    </template>
    <template #default>
      <textarea placeholder="输入内容..." />
    </template>
  </CollapsePanel>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import CollapsePanel from '@/components/CollapsePanel/index.vue';

const isOpen = ref(true);

const handleParse = () => { /* ... */ };
const handleClear = () => { /* ... */ };
</script>
```

### 使用 footer slot

通过 `#footer` slot 添加底部操作区域：

```vue
<template>
  <CollapsePanel>
    <template #header><span>配置面板</span></template>
    <template #default>
      <p>配置内容</p>
    </template>
    <template #footer>
      <div style="display: flex; gap: 8px; justify-content: flex-end">
        <button class="btn" @click="handleCancel">取消</button>
        <button class="btn" @click="handleSave">保存</button>
      </div>
    </template>
  </CollapsePanel>
</template>
```

## 样式说明

### CSS 变量

组件使用全局 CSS 变量，自动适配主题：

| 变量 | 用途 |
|------|------|
| `--bg-card` | 面板背景色、header 背景色 |
| `--border-light` | 面板边框、header 底部分割线、footer 顶部分割线 |
| `--text-secondary` | 展开箭头图标颜色 |
| `--accent` | 键盘聚焦时的轮廓颜色 |

### 展开/折叠原理

内容区域使用 CSS Grid 的 `grid-template-rows` 实现展开折叠：

- 折叠状态：`grid-template-rows: 0fr`，内容高度为 0
- 展开状态：`grid-template-rows: 1fr`，内容高度自适应
- 内层 `overflow: hidden` 配合 `0fr` 实现内容完全隐藏

### data-state 属性

面板根元素通过 `data-state` 属性标识当前状态，可用于外部样式定制：

- `data-state="open"`：展开状态
- `data-state="closed"`：折叠状态

### 深色主题

组件自动支持深色主题，无需额外配置。CSS 变量会根据 `body.dark` 类自动切换。

## 注意事项

### 1. 独立使用 vs 分组使用

- **独立使用**：直接使用 `CollapsePanel`，通过 `defaultOpen` 或 `v-model:open` 控制状态
- **分组使用**：将 `CollapsePanel` 放在 `CollapseGroup` 内，通过 `value` 标识，由 Group 统一管理

### 2. Group 模式下必须传 value

在 `CollapseGroup` 内使用的 `CollapsePanel` 必须传入 `value` prop，否则 Group 无法识别和管理面板状态。

### 3. header 内按钮的点击阻止

在 `#header` slot 中放置按钮等交互元素时，需添加 `@click.stop` 阻止点击冒泡到 header 的 toggle 处理器，避免点击按钮时同时触发面板折叠。

### 4. collapsible 属性仅在 single 模式下生效

`collapsible` 控制 single 模式下是否允许点击已展开的面板将其关闭。在 multiple 模式下，面板始终可以独立关闭，`collapsible` 无实际效果。

### 5. defaultOpen 与 Group 的交互

在 Group 模式下，`CollapsePanel` 的 `defaultOpen` 仅在组件挂载时生效一次：若 `defaultOpen` 为 true 且 value 不在 Group 的 openItems 中，会将 value 注册进去。

### 6. 类型导入

使用组件时，如需类型提示，导入类型定义：

```typescript
import CollapsePanel from '@/components/CollapsePanel/index.vue';
import CollapseGroup from '@/components/CollapsePanel/CollapseGroup.vue';
import type { CollapsePanelProps, CollapseGroupProps, CollapseGroupType } from '@/components/CollapsePanel/types';
```

## 最佳实践

### 1. 简单场景使用独立模式

只有一个面板时，直接使用 `CollapsePanel`，无需 `CollapseGroup`：

```vue
<CollapsePanel v-model:open="isOpen">
  <template #header><span>标题</span></template>
  <template #default><p>内容</p></template>
</CollapsePanel>
```

### 2. 多面板使用 Group 统一管理

多个面板需要协调展开行为时，使用 `CollapseGroup`：

```vue
<CollapseGroup v-model="openItems" type="multiple">
  <CollapsePanel v-for="item in items" :key="item.id" :value="item.id">
    <template #header><span>{{ item.title }}</span></template>
    <template #default><p>{{ item.content }}</p></template>
  </CollapsePanel>
</CollapseGroup>
```

### 3. header 内交互元素使用 @click.stop

按钮、链接等交互元素放在 header 内时，必须阻止冒泡：

```vue
<template #header>
  <span>标题</span>
  <button @click.stop="handleAction">操作</button>
</template>
```

### 4. 使用 data-state 定制样式

利用 `data-state` 属性为不同状态定制样式：

```css
.collapse-panel[data-state="closed"] {
  opacity: 0.8;
}
```

## 相关链接

- [组件开发规范](组件开发规范.md)
- [组件汇总文档](README.md)
- [CSS开发规范](../指南/CSS开发规范.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-05-10 | v1.0.0 | 初始创建，支持独立/分组使用、多选/手风琴模式、受控/非受控状态、自定义 header/footer |
