---
name: standards
description: 强制执行 mbox 项目开发标准。在创建组件、工具或任何代码更改时调用，以确保符合项目约定。
updated: 2026-03-23
---

# 项目标准

此技能确保所有代码都遵循 mbox 项目开发标准。

## 何时调用

**必须在以下情况下调用此技能：**
- 创建新的 Vue 组件
- 创建新的工具或实用程序
- 修改现有组件或工具
- 添加新样式或 CSS
- 影响项目结构的任何代码更改

## 核心标准

### 1. 全局样式优先级（关键）

**全局样式目录：** `src/styles/`

**样式架构（SCSS 模块化）：**
- `variables.scss` - 设计令牌（颜色、字体、间距等）
- `mixins.scss` - 混合宏（可复用的样式块）
- `functions.scss` - 自定义 SCSS 函数
- `reset.scss` - 浏览器样式重置
- `global.scss` - 全局通用样式
- `index.scss` - 模块统一导出入口

**规则：**
- **始终优先使用全局 CSS 类** 而不是自定义样式
- 所有工具页面必须导入全局样式：
  ```javascript
  import '../../styles/reset.scss'
  import '../../styles/global.scss'
  ```
- 使用 CSS 变量而不是硬编码颜色
- 全局 CSS 定义：
  - 主题变量（浅色/深色模式）
  - 基础组件样式：`.btn`、`.btn-primary`、`.icon-btn`、`.card`、`.input` 等
  - 颜色变量：`--bg-*`、`--text-*`、`--border-*`、`--accent`、`--success`、`--danger` 等

**CSS 变量命名：**
- 背景：`--bg-page`、`--bg-card`、`--bg-code`、`--bg-hover`、`--bg-active`
- 文本：`--text-primary`、`--text-secondary`、`--text-placeholder`、`--text-disabled`
- 边框：`--border-light`、`--border-dark`
- 强调色：`--accent`、`--accent-hover`、`--accent-active`、`--accent-light`
- 状态：`--success`、`--danger`、`--warning`、`--info`（以及 `*-light` 变体）
- 阴影：`--shadow-sm`、`--shadow-md`、`--shadow-lg`
- 圆角：`--radius-sm`、`--radius-md`、`--radius-lg`、`--radius-xl`

### 2. 组件开发

**文件结构：**
- 所有 Vue 组件使用 `.vue` 扩展名
- 组件命名：PascalCase（例如 `JsonFormatApp.vue`、`ResponsiveButtonGroup.vue`）
- 将组件放在适当的目录中：
  - `src/components/` - 可重用组件
  - `src/tools/<tool-name>/` - 工具特定组件
  - `src/popup/` - 弹出页面组件

**组件目录结构（推荐）：**
```
src/components/
├── ComponentName/
│   ├── index.vue       # 组件本体（唯一入口）
│   └── types.ts        # 组件 TS 类型
```

**使用方式（推荐）：**
- 直接导入 `.vue` 文件：`import ComponentName from '@/components/ComponentName/index.vue'`
- 从 `types.ts` 导入类型：`import type { TypeName } from '@/components/ComponentName/types'`
- **不使用** `index.ts`：通过 index.ts 导入会导致 `defineExpose` 的类型推断失效

**组件结构（组合式 API）：**
```vue
<template>
  <div class="component-name">
    <!-- 模板内容 -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

/**
 * 组件名称
 */
defineOptions({
  name: 'ComponentName'
});

// ====================================
// 响应式状态
// ====================================

/**
 * 响应式数据
 */
const data = ref<string>('');

/**
 * 计算属性
 */
const computedData = computed(() => {
  return data.value.toUpperCase();
});

// ====================================
// 监听器
// ====================================

/**
 * 监听数据变化
 */
watch(data, (newVal) => {
  console.log('数据变化:', newVal);
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载时执行
 */
onMounted(() => {
  console.log('组件已挂载');
});

/**
 * 组件卸载前执行
 */
onBeforeUnmount(() => {
  console.log('组件即将卸载');
});

// ====================================
// 组件方法
// ====================================

/**
 * 处理点击事件
 */
const handleClick = (): void => {
  console.log('点击事件');
};

/**
 * 暴露方法给父组件
 */
defineExpose({
  handleClick
});
</script>

<style lang="scss" scoped>
.component-name {
  // 组件样式
}
</style>
```

**Props 定义：**
```typescript
interface ComponentProps {
  /**
   * 组件标题
   */
  title: string;
  /**
   * 计数
   */
  count?: number;
  /**
   * 配置选项
   */
  options?: string[];
}

const props = defineProps<ComponentProps>();
```

**Emits 定义：**
```typescript
interface ComponentEmits {
  /**
   * 点击事件
   */
  (e: 'click', value: string): void;
  /**
   * 更新事件
   */
  (e: 'update:modelValue', value: string): void;
}

const emit = defineEmits<ComponentEmits>();
```

**组件调用方式：**
```vue
<script setup lang="ts">
import { ref } from 'vue';
import ComponentName from '@/components/ComponentName/index.vue';

const componentRef = ref<InstanceType<typeof ComponentName> | null>(null);

const handleClick = () => {
  componentRef.value?.methodName();
};
</script>
```

**组件样式：**
- 使用 `<style lang="scss" scoped>` 作为组件特定样式
- 尽可能使用全局 CSS 类
- 使用全局 CSS 变量进行颜色、间距等设置
- 避免重复全局样式
- 仅定义组件独有的样式

### 3. 实用程序函数

**位置：**
- 工具特定实用程序：`src/tools/<tool-name>/utils.ts` 或在组件内部
- 共享实用程序：`src/utils/`（如需要则创建）

**命名：**
- 函数名使用 camelCase
- 使用描述性名称以表明用途
- 导出需要重用的函数

**示例：**
```typescript
// 格式化文件大小
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
```

### 4. 样式管理

**全局样式：**
- 位置：`src/styles/`
- 包含：主题变量、基础组件样式
- 在所有工具页面中导入：
  ```javascript
  import '../../styles/reset.scss'
  import '../../styles/global.scss'
  ```

**工具特定样式：**
- 位置：`src/tools/<tool-name>/<ToolName>App.scss`
- 仅包含工具独有的样式
- 使用全局 CSS 变量

**组件样式：**
- 在 `.vue` 文件中使用 `<style lang="scss" scoped>`
- 仅包含组件特定样式
- 使用全局 CSS 类和变量

### 5. SCSS 模块化

**使用 `@use` 而非 `@import`：**
```scss
// 推荐
@use '../../styles/index.scss' as *;

// 不推荐
@import '../../styles/variables.scss';
```

**全局资源自动注入：**
通过构建工具自动注入 `@use` 语句（如配置了 Vite）：
```javascript
// vite.config.js
export default {
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/styles/index.scss" as *;`
      }
    }
  }
}
```

### 6. 通用组件

**位置：** `src/components/`

**使用方法：**
```vue
<script setup lang="ts">
import { ref } from 'vue';
import ComponentName from '@/components/ComponentName/index.vue';

const componentRef = ref<InstanceType<typeof ComponentName> | null>(null);

const handleClick = () => {
  componentRef.value?.methodName();
};
</script>
```

**可用组件：**
- `ResponsiveButtonGroup` - 带有溢出菜单的响应式按钮组
- `ToastContainer` - 全局 Toast 通知系统

### 7. 页面结构

**弹出页面：** `src/popup/`
- 扩展弹出界面

**工具：** `src/tools/<tool-name>/`
- 独立工具页面
- 可通过 URL 访问

**页面：** `pages/`
- 未在清单中声明的 HTML 文件
- 直接 URL 访问

### 8. TypeScript

**文件扩展名：**
- 脚本文件：`.ts`
- Vue 组件：`.vue`

**优势：**
- 类型安全
- 更好的开发体验
- 尽早发现错误

**类型定义：**
```typescript
interface User {
  id: number
  name: string
  email: string
}

type UserRole = 'admin' | 'user' | 'guest'
```

### 9. Extension.js 配置

**配置文件：** `extension.config.js`

**浏览器目标：**
- Chrome、Edge、Firefox
- 使用 `--browser` 参数指定：
  ```bash
  npm run dev -- --browser=chrome
  npm run build -- --browser=firefox
  ```

## 提交前检查清单

- [ ] 所有组件尽可能使用全局 CSS 类
- [ ] 所有页面都导入 `reset.scss` 和 `global.scss`
- [ ] 使用 CSS 变量而不是硬编码颜色
- [ ] 组件样式使用 `<style lang="scss" scoped>`
- [ ] 组件中没有重复的全局样式
- [ ] 组件遵循命名约定（PascalCase）
- [ ] 组件位于适当的目录中
- [ ] 实用程序函数组织得当
- [ ] 使用 TypeScript 确保类型安全
- [ ] 代码遵循代码库中的现有模式
- [ ] 使用 `@use` 而非 `@import` 加载 SCSS 模块

## 常见错误

1. **硬编码颜色** - 始终使用 CSS 变量
2. **重复全局样式** - 使用现有的全局 CSS 类
3. **不导入全局样式** - 所有工具必须导入 `reset.scss` 和 `global.scss`
4. **使用内联样式** - 优先使用 CSS 类和作用域样式
5. **创建重复的实用程序** - 检查实用程序是否已存在
6. **忽略组件结构** - 遵循已建立的目录结构
7. **使用 `@import` 而非 `@use`** - SCSS 模块化系统要求使用 `@use`

## 示例

### 好的示例：
```vue
<template>
  <div class="card">
    <button class="btn btn-primary" @click="handleClick">
      提交
    </button>
    <input class="input" v-model="value" />
  </div>
</template>

<script>
export default {
  methods: {
    handleClick() {
      // 处理点击
    }
  }
}
</script>

<style lang="scss" scoped>
.card {
  margin: var(--radius-md);
}
</style>
```

### 坏的示例：
```vue
<template>
  <div style="background: #ffffff; border-radius: 8px;">
    <button style="background: #3b82f6; color: white; padding: 6px 14px;">
      提交
    </button>
  </div>
</template>

<style lang="scss" scoped>
/* 重复全局样式 */
.btn {
  padding: 6px 14px;
  border-radius: 8px;
}
</style>
```

## 资源

- 全局样式：[src/styles/](file:///Users/mrcode/Documents/trae_projects/mbox/src/styles/)
- 组件示例：[src/components/](file:///Users/mrcode/Documents/trae_projects/mbox/src/components/)
- 工具示例：[src/tools/](file:///Users/mrcode/Documents/trae_projects/mbox/src/tools/)
- 项目开发规范：[docs/项目开发规范.md](file:///Users/mrcode/Documents/trae_projects/mbox/docs/项目开发规范.md)
- CSS 开发规范：[docs/CSS开发规范.md](file:///Users/mrcode/Documents/trae_projects/mbox/docs/CSS开发规范.md)
- 快速开始：[docs/快速开始.md](file:///Users/mrcode/Documents/trae_projects/mbox/docs/快速开始.md)
