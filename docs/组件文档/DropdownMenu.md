# DropdownMenu 组件

> **创建日期**：2026-04-11
> **最后更新**：2026-04-11

## 概述

DropdownMenu 是一个通用下拉菜单组件，支持点击和悬停两种触发方式，具有智能定位、分隔线、危险操作样式等功能。适用于工具栏操作、节点操作等场景。

## 功能特性

- ✅ 支持点击（click）和悬停（hover）两种触发方式
- ✅ 智能定位：当右侧空间不足时自动右对齐
- ✅ 支持分隔线，自动过滤连续分隔线
- ✅ 支持危险操作样式（红色警示）
- ✅ hover 模式下延迟关闭（150ms），避免误操作
- ✅ 点击外部自动关闭菜单
- ✅ 使用全局 CSS 变量，自动适配深色/浅色主题

## 组件位置

```
src/components/DropdownMenu/
├── index.vue    # 组件本体
└── types.ts     # 类型定义和常量
```

## Props

| 属性 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| icon | string | 否 | - | 显示图标（emoji 或其他字符） |
| label | string | 否 | - | 显示文本 |
| title | string | 否 | - | 鼠标悬停提示 |
| items | DropdownMenuItem[] | 是 | - | 菜单项列表 |
| trigger | TriggerType | 否 | 'click' | 触发方式：'click' 或 'hover' |

## Types

### DropdownMenuItem

菜单项配置接口：

```typescript
interface DropdownMenuItem {
  id?: string;           // 菜单项唯一标识
  icon?: string;         // 显示图标
  label: string;         // 显示文本
  title?: string;        // 鼠标悬停提示
  disabled?: boolean;    // 是否禁用
  divider?: boolean;     // 是否为分隔线
  danger?: boolean;      // 是否为危险操作样式（红色）
  visible?: boolean;     // 是否可见，默认 true
  action?: () => void;   // 点击回调函数
}
```

### TriggerType

触发方式类型：

```typescript
type TriggerType = 'click' | 'hover';
```

### TRIGGER_TYPE

触发方式常量，推荐使用常量而非字符串字面量：

```typescript
const TRIGGER_TYPE = {
  CLICK: 'click',
  HOVER: 'hover'
} as const;
```

## 使用示例

### 基础使用（click 触发）

```vue
<template>
  <DropdownMenu
    icon="⋯"
    label="更多"
    title="更多操作"
    :items="menuItems"
  />
</template>

<script setup lang="ts">
import DropdownMenu from '@/components/DropdownMenu/index.vue';
import type { DropdownMenuItem } from '@/components/DropdownMenu/types';

const menuItems: DropdownMenuItem[] = [
  { id: 'edit', icon: '✏️', label: '编辑', action: () => console.log('编辑') },
  { id: 'copy', icon: '📋', label: '复制', action: () => console.log('复制') },
  { id: 'divider1', label: '', divider: true },
  { id: 'delete', icon: '🗑️', label: '删除', danger: true, action: () => console.log('删除') }
];
</script>
```

### hover 触发模式

适用于高频操作场景，鼠标悬停即可展开菜单：

```vue
<template>
  <DropdownMenu
    icon="📂"
    label="折叠/展开"
    title="折叠或展开子节点"
    trigger="hover"
    :items="expandCollapseItems"
  />
</template>

<script setup lang="ts">
import DropdownMenu from '@/components/DropdownMenu/index.vue';
import type { DropdownMenuItem } from '@/components/DropdownMenu/types';

const expandCollapseItems: DropdownMenuItem[] = [
  { id: 'expand-1', icon: '📂', label: '展开第1级', action: () => expandToLevel(1) },
  { id: 'collapse-1', icon: '📁', label: '折叠第1级', action: () => collapseAll(1) },
  { id: 'divider1', label: '', divider: true },
  { id: 'expand-all', icon: '📂', label: '展开所有', action: () => expandAll() },
  { id: 'collapse-all', icon: '📁', label: '折叠所有', action: () => collapseAll() }
];
</script>
```

### 使用常量定义触发方式

```vue
<template>
  <DropdownMenu
    icon="⋯"
    label="更多"
    :trigger="TRIGGER_TYPE.HOVER"
    :items="menuItems"
  />
</template>

<script setup lang="ts">
import DropdownMenu from '@/components/DropdownMenu/index.vue';
import { TRIGGER_TYPE } from '@/components/DropdownMenu/types';
</script>
```

### 动态菜单项

根据条件动态生成菜单项：

```vue
<template>
  <DropdownMenu
    icon="⋯"
    label="更多"
    :items="getMenuItems(node)"
  />
</template>

<script setup lang="ts">
import DropdownMenu from '@/components/DropdownMenu/index.vue';
import type { DropdownMenuItem } from '@/components/DropdownMenu/types';

const getMenuItems = (node: any): DropdownMenuItem[] => {
  const items: DropdownMenuItem[] = [
    { id: 'copy-path', icon: '📋', label: '复制路径', action: () => copyPath(node) }
  ];
  
  // 根据条件添加删除选项
  if (node.key) {
    items.push(
      { id: 'divider', label: '', divider: true },
      { id: 'delete', icon: '🗑️', label: '删除节点', danger: true, action: () => deleteNode(node) }
    );
  }
  
  return items;
};
</script>
```

### 条件隐藏菜单项

使用 `visible` 属性控制菜单项显示：

```vue
<script setup lang="ts">
const menuItems: DropdownMenuItem[] = [
  { id: 'edit', icon: '✏️', label: '编辑', action: () => {} },
  { id: 'admin', icon: '⚙️', label: '管理', visible: isAdmin, action: () => {} }
];
</script>
```

## 样式说明

### CSS 变量

组件使用全局 CSS 变量，自动适配主题：

| 变量 | 用途 |
|------|------|
| `--bg-card` | 菜单背景色 |
| `--border-light` | 边框颜色 |
| `--radius-md` | 圆角大小 |
| `--shadow-md` | 阴影效果 |
| `--text-primary` | 文字颜色 |
| `--bg-hover` | 悬停背景色 |
| `--accent` | 强调色（悬停文字） |
| `--danger` | 危险操作颜色 |
| `--danger-light` | 危险操作悬停背景 |

### SCSS 变量

组件内部使用 SCSS 变量保持一致性：

```scss
@use '../../styles/variables' as *;

.dropdown-item {
  padding: $spacing-8 $spacing-12;
  gap: $spacing-8;
  font-size: $font-size-body-sm;
}
```

### 深色主题

组件自动支持深色主题，无需额外配置。CSS 变量会根据 `body.dark` 类自动切换。

## 注意事项

### 1. 触发方式选择

- **click**：适用于低频操作，需要明确点击才能展开
- **hover**：适用于高频操作，鼠标悬停即可展开，减少点击次数

### 2. hover 模式的延迟关闭

hover 模式下，菜单会在鼠标离开后延迟 150ms 关闭。这是为了让用户有时间将鼠标移动到菜单上，避免菜单意外关闭。

### 3. 智能定位

组件会自动检测右侧空间是否足够显示菜单。如果空间不足，菜单会自动右对齐显示。

### 4. 分隔线处理

连续的分隔线会被自动过滤，只显示有效的分隔线。分隔线只在前后都有非分隔线项时才显示。

### 5. 事件冒泡

组件内部使用 `.stop` 修饰符阻止事件冒泡，避免影响父组件的事件处理。

### 6. 类型导入

使用组件时，需要同时导入组件和类型：

```typescript
import DropdownMenu from '@/components/DropdownMenu/index.vue';
import type { DropdownMenuItem } from '@/components/DropdownMenu/types';
import { TRIGGER_TYPE } from '@/components/DropdownMenu/types';
```

## 最佳实践

### 1. 菜单项配置

建议为每个菜单项配置完整的属性：

```typescript
{
  id: 'unique-id',      // 唯一标识，便于调试
  icon: '🎨',           // 图标
  label: '操作名称',     // 显示文本
  title: '操作提示',     // 悬停提示
  action: () => {}      // 点击回调
}
```

### 2. 危险操作

对于删除等危险操作，使用 `danger: true` 标记：

```typescript
{ id: 'delete', icon: '🗑️', label: '删除', danger: true, action: () => deleteItem() }
```

### 3. 分组使用分隔线

使用分隔线将相关操作分组：

```typescript
[
  { id: 'edit', label: '编辑' },
  { id: 'copy', label: '复制' },
  { id: 'divider', label: '', divider: true },
  { id: 'delete', label: '删除', danger: true }
]
```

### 4. 高频操作使用 hover

对于用户频繁使用的操作（如折叠/展开），使用 hover 触发：

```vue
<DropdownMenu trigger="hover" :items="frequentActions" />
```

## 相关链接

- [组件开发规范](组件开发规范.md)
- [组件汇总文档](README.md)
- [CSS开发规范](../指南/CSS开发规范.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-11 | v1.0.0 | 初始创建，支持 click/hover 触发、智能定位、分隔线、危险样式 |
