# WhatsNew 组件

> **创建日期**：2026-04-08
> **最后更新**：2026-04-11

## 概述

WhatsNew 是一个更新日志弹窗组件，用于在工具版本更新时向用户展示更新内容。组件会自动检测版本变化，在新版本首次打开时弹出更新日志。

## 功能特性

- ✅ 自动检测版本更新
- ✅ 支持多种更新类型（新增、改进、修复、变更、弃用、移除、安全）
- ✅ 支持多个版本的更新日志展示
- ✅ 最新版本高亮显示
- ✅ **支持层级缩进样式**（子项以 `  - ` 开头）
- ✅ 支持深色/浅色主题自动切换
- ✅ 优雅的弹窗动画效果
- ✅ 版本状态持久化存储

## 组件位置

```
src/components/WhatsNew/
└── index.vue       # 组件本体
```

## Props

### toolMetadata

工具元数据对象，包含工具的基本信息和更新日志。

**类型：** `ToolMetadata`

**必需：** 是

**结构：**
```typescript
interface ToolMetadata {
  id: string;              // 工具唯一标识
  name: string;            // 工具名称
  icon: string;            // 工具图标
  path: string;            // 工具页面路径
  description: string;     // 工具描述
  version: string;         // 当前版本号
  changelogs: ChangelogItem[];  // 更新日志列表
}
```

## Methods

### show()

手动显示更新日志弹窗。

**参数：** 无

**返回值：** 无

**示例：**
```vue
<script setup>
import { ref } from 'vue';
import WhatsNew from '../../components/WhatsNew/index.vue';

const whatsNewRef = ref(null);

const showChangelog = () => {
  whatsNewRef.value?.show();
};
</script>
```

## 更新日志类型

ChangelogItem 支持以下更新类型：

### 必需字段

| 字段 | 类型 | 图标 | 说明 |
|------|------|------|------|
| version | string | - | 版本号 |
| date | string | - | 发布日期 |
| features | string[] | ✨ | 新增功能 |
| fixes | string[] | 🐛 | 问题修复 |

### 可选字段

| 字段 | 类型 | 图标 | 说明 |
|------|------|------|------|
| improvements | string[] | ⚡ | 改进优化（性能优化、UI 改进、代码重构等） |
| changes | string[] | 🔄 | 变更（可能影响向后兼容性的变更） |
| deprecations | string[] | ⚠️ | 弃用功能（即将移除的功能） |
| removals | string[] | 🗑️ | 移除功能（已移除的功能） |
| security | string[] | 🔒 | 安全更新（安全相关的修复和改进） |

## 使用示例

### 基础使用

```vue
<template>
  <div class="app">
    <button @click="showChangelog">查看更新日志</button>
    <whats-new ref="whatsNewRef" :tool-metadata="metadata" />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import WhatsNew from '../../components/WhatsNew/index.vue';
import { metadata } from './metadata';

const whatsNewRef = ref(null);

const showChangelog = () => {
  whatsNewRef.value?.show();
};
</script>
```

### 完整的 metadata 示例

```typescript
import type { ToolMetadata } from '../types';

export const metadata: ToolMetadata = {
  id: 'mbox-example',
  name: '示例工具',
  icon: '🔧',
  path: 'pages/tools/mbox-example.html',
  description: '这是一个示例工具',
  version: '1.1.0',
  changelogs: [
    {
      version: '1.1.0',
      date: '2026-04-03',
      features: [
        '新增深色模式自动切换',
        '新增快捷键支持'
      ],
      improvements: [
        '优化 Toast 通知样式',
        '提升大文件加载速度 50%'
      ],
      fixes: [
        '修复深色模式下文字颜色问题'
      ],
      changes: [
        'API 接口返回格式调整'
      ],
      security: [
        '修复 XSS 漏洞'
      ]
    },
    {
      version: '1.0.0',
      date: '2026-04-01',
      features: [
        '首次发布'
      ],
      fixes: []
    }
  ]
};
```

### 简化的 metadata 示例

```typescript
export const metadata: ToolMetadata = {
  id: 'mbox-simple',
  name: '简单工具',
  icon: '📝',
  path: 'pages/tools/mbox-simple.html',
  description: '这是一个简单的工具',
  version: '1.0.1',
  changelogs: [
    {
      version: '1.0.1',
      date: '2026-04-02',
      features: [
        '新增历史记录功能'
      ],
      improvements: [
        '优化用户体验'
      ],
      fixes: [
        '修复已知问题'
      ]
    }
  ]
};
```

### 层级缩进示例

组件支持层级缩进样式，子项以 `  - `（两个空格 + 短横线）开头：

```typescript
export const metadata: ToolMetadata = {
  id: 'mbox-json',
  name: 'JSON 格式化',
  icon: '{ }',
  path: 'pages/tools/mbox-json.html',
  description: '格式化、压缩、树形视图',
  version: '1.0.2',
  changelogs: [
    {
      version: '1.0.2',
      date: '2026-04-11',
      features: [
        '新增多级折叠/展开功能',
        '  - 支持展开/折叠第1级、第2级、第3级',
        '  - 支持展开所有、折叠所有',
        '节点操作按钮组重构',
        '  - 复制字段、复制值、折叠/展开、更多操作',
        '  - 折叠/展开菜单支持 hover 触发'
      ],
      improvements: [
        '新增 DropdownMenu 下拉菜单组件',
        '  - 支持点击和悬停两种触发方式',
        '  - 智能定位，自动右对齐'
      ],
      fixes: []
    }
  ]
};
```

**渲染效果：**

```
✨ 新增功能
• 新增多级折叠/展开功能
    ◦ 支持展开/折叠第1级、第2级、第3级
    ◦ 支持展开所有、折叠所有
• 节点操作按钮组重构
    ◦ 复制字段、复制值、折叠/展开、更多操作
    ◦ 折叠/展开菜单支持 hover 触发
```

## 版本检测逻辑

### 首次使用

如果用户首次使用该工具，组件会记录当前版本，但不显示更新日志。

### 版本更新

如果检测到版本号变化，组件会自动弹出更新日志。

### 手动查看

用户可以通过点击"更新"按钮手动查看更新日志。

## 样式说明

组件使用全局 CSS 变量，自动适配主题：

- `--bg-card` - 弹窗背景色
- `--bg-page` - 版本区块背景色
- `--border-light` - 边框颜色
- `--text-primary` - 主要文字颜色
- `--text-secondary` - 次要文字颜色
- `--accent` - 强调色（用于最新版本标识）
- `--accent-light` - 强调色浅色（用于最新版本背景）

## 注意事项

1. **版本号格式**
   建议使用语义化版本号（如 `1.0.0`、`1.1.0`）

2. **日期格式**
   建议使用 `YYYY-MM-DD` 格式

3. **更新内容**
   - 每条更新内容应简洁明了
   - 建议以动词开头（如"新增"、"优化"、"修复"）
   - 避免过长的描述

4. **版本存储**
   组件使用 Pinia store 持久化版本信息，用户关闭浏览器后仍会记住

5. **向后兼容**
   所有新增的更新类型字段都是可选的，现有代码无需修改即可继续使用

## 最佳实践

1. **合理分类更新内容**
   ```typescript
   // ✅ 推荐：合理分类
   {
     features: ['新增深色模式'],
     improvements: ['优化加载速度'],
     fixes: ['修复按钮点击问题']
   }

   // ❌ 不推荐：全部放在 features
   {
     features: [
       '新增深色模式',
       '优化加载速度',
       '修复按钮点击问题'
     ],
     fixes: []
   }
   ```

2. **使用简洁的描述**
   ```typescript
   // ✅ 推荐
   features: ['新增深色模式自动切换']

   // ❌ 不推荐
   features: ['我们为这个工具新增了一个非常棒的深色模式自动切换功能，用户可以根据系统设置自动切换主题']
   ```

3. **重要变更放在前面**
   ```typescript
   features: [
     '新增历史记录功能',      // 重要功能
     '新增快捷键支持',        // 重要功能
     '优化界面样式'           // 次要改进
   ]
   ```

4. **安全更新单独列出**
   ```typescript
   {
     security: [
       '修复 XSS 漏洞',
       '更新依赖库版本'
     ]
   }
   ```

5. **使用层级缩进组织复杂更新**
   当一个功能有多个子项时，使用 `  - ` 前缀创建层级结构：
   ```typescript
   // ✅ 推荐：使用层级缩进
   features: [
     '新增多级折叠/展开功能',
     '  - 支持展开/折叠第1级、第2级、第3级',
     '  - 支持展开所有、折叠所有'
   ]

   // ❌ 不推荐：平铺所有内容
   features: [
     '新增多级折叠/展开功能',
     '支持展开/折叠第1级、第2级、第3级',
     '支持展开所有、折叠所有'
   ]
   ```

   **层级缩进规则：**
   - 子项以 `  - ` 开头（两个空格 + 短横线 + 一个空格）
   - 子项会自动移除前缀并添加缩进样式
   - 子项使用 `◦` 符号作为列表标记
   - 子项颜色较浅（`--text-tertiary`）

## 相关链接

- [工具元数据类型定义](../../src/tools/types.ts)
- [版本 Store](../../src/stores/versionStore.ts)
- [组件开发规范](组件开发规范.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-11 | v1.1.0 | 新增层级缩进样式支持（子项以 `  - ` 开头） |
| 2026-04-08 | v1.0.0 | 初始创建 |
