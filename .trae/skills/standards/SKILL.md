---
name: standards
description: 强制执行 mbox 项目开发标准。在创建组件、工具或任何代码更改时调用，以确保符合项目约定。
updated: 2026-03-25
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

#### 样式作用域选择原则

根据组件类型选择是否使用 `scoped`：

**1. 通用组件（src/components/）**
- **必须使用 `<style lang="scss" scoped>`**
  - 确保样式隔离，避免污染全局样式
  - 组件会被多个地方复用，需要样式隔离
  - 默认使用内联样式，直接在 `.vue` 文件中编写样式

- **独立样式文件的正确使用方式**
  - 当样式代码量超过 200 行时，可考虑提取到独立的 `.scss` 文件
  - **必须在组件的 `<style lang="scss" scoped>` 块中使用 `@use` 导入**：
    ```vue
    <style lang="scss" scoped>
    @use "ComponentName" as *;
    </style>
    ```
  - **不要在 `<script>` 标签中导入单文件 SCSS**，否则会构建成全局样式
  - 仅在需要全局样式时才在 script 中导入（如第三方组件的样式文件）

- **使用全局 CSS 变量**
  - 使用 `--bg-*`、`--text-*`、`--accent` 等全局变量
  - 自动适配深色/浅色主题

- **深度选择器**
  - 使用 `:deep()` 穿透 scoped 样式覆盖第三方组件：
    ```scss
    <style lang="scss" scoped>
    :deep(.third-party-class) {
      background-color: var(--accent);
    }
    </style>
    ```

**2. 工具页面（src/tools/）**
- **不使用 `scoped`，直接写全局样式**
  - 每个工具是独立的入口页面，不会被复用
  - 不需要样式隔离
  - 简化第三方组件样式覆盖

- **独立样式文件的使用方式**
  - 可以直接导入独立的 `.scss` 文件，不需要 scoped：
    ```vue
    <style lang="scss">
    @use "ToolName" as *;
    </style>
    ```

- **覆盖第三方组件样式**
  - 直接使用全局样式覆盖，不需要 `:deep()` 或 `:global()`
  - 示例：
    ```scss
    <style lang="scss">
    .vjs-tree-node:hover {
      background-color: var(--bg-hover);
    }
    </style>
    ```

#### 覆盖第三方组件样式的最佳实践

**场景 1：需要覆盖第三方样式且兼容主题**

当需要覆盖第三方组件样式，并且需要适配暗色/浅色主题时，推荐使用 CSS 变量方案：

```vue
<style lang="scss" scoped>
// 定义主题色变量（用于覆盖第三方组件）
:global(body) {
  --third-party-bg: unset;
}

:global(body.dark) {
  --third-party-bg: rgba(59, 130, 246, 0.15);
}

// 覆盖第三方组件内部样式
:deep(.third-party-component) {
  background-color: var(--third-party-bg, #e6f7ff) !important;
}
</style>
```

**优点**：
- 性能好：CSS 变量在运行时动态切换
- 可维护：只需要在 `:global(body.dark)` 中修改变量值
- 类型安全：避免在 scoped 样式中大量使用 `:global()`
- 可扩展：未来可以轻松添加更多主题

**场景 2：不需要兼容主题的第三方样式覆盖**

如果不需要兼容主题，可以直接使用 `:deep()`：

```vue
<style lang="scss" scoped>
:deep(.third-party-component) {
  background-color: var(--accent);
}
</style>
```

**场景 3：全局第三方样式（不使用 scoped）**

如果样式是全局的，不需要 scoped 限制，可以使用以下方式之一：

**方式 1：不在 `<style scoped>` 中引入**
```vue
<style lang="scss">
// 全局样式，不使用 scoped
.third-party-component {
  background-color: var(--accent);
}
</style>
```

**注意**：这种方式会污染全局样式，仅在明确需要全局样式时使用。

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

### 9. vue-tsc 类型检查规范

#### 概述

vue-tsc 是 Vue 3 的官方 TypeScript 类型检查工具，用于对 Vue 单文件组件（SFC）进行类型检查。本项目使用 vue-tsc 确保代码的类型安全性。

#### 基本使用

**运行类型检查：**
```bash
npm run typecheck
```

**类型检查配置：**
在 `package.json` 中定义类型检查脚本：
```json
{
  "scripts": {
    "typecheck": "vue-tsc --noEmit"
  }
}
```

#### tsconfig.json 配置

**基本配置：**
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": false,
    "strictNullChecks": false,
    "skipLibCheck": true
  },
  "vueCompilerOptions": {
    "target": 3,
    "strictTemplates": false
  }
}
```

**配置说明：**
- **`strict`** - 启用所有严格类型检查选项
- **`noImplicitAny`** - 禁止隐式 any 类型（本项目设置为 false）
- **`strictNullChecks`** - 严格的 null 检查（本项目设置为 false）
- **`skipLibCheck`** - 跳过库文件的类型检查
- **`vueCompilerOptions.strictTemplates`** - 启用模板严格类型检查（本项目设置为 false）

#### 第三方库类型声明

**创建类型声明文件：**

当第三方库缺少类型定义时，在 `src/types/` 目录下创建类型声明文件：

```typescript
// src/types/library-name.d.ts
import { DefineComponent } from 'vue';

declare module 'library-name' {
  export interface ComponentProps {
    prop1: string;
    prop2?: number;
  }

  export const ComponentName: DefineComponent<ComponentProps>;
}
```

**示例：v-code-diff 类型声明**

```typescript
// src/types/v-code-diff.d.ts
import { DefineComponent } from 'vue';

declare module 'v-code-diff' {
  export interface StatSlotProps {
    stat: {
      additionsNum: number;
      deletionsNum: number;
    };
  }

  export const CodeDiff: DefineComponent<{
    oldString?: string;
    newString?: string;
    language?: string;
    outputFormat?: 'side-by-side' | 'line-by-line';
    theme?: 'light' | 'dark';
    context?: number;
    diffStyle?: 'word' | 'char';
    maxHeight?: string;
  }, {}, {}, {}, {}, {
    stat?: (props: StatSlotProps) => any;
  }>;
}
```

**类型声明文件命名规范：**
- 使用库名作为文件名：`library-name.d.ts`
- 存放在 `src/types/` 目录下
- 使用 `declare module` 声明模块
- 导出完整的组件类型定义

#### 常见类型错误及解决方案

**错误 1: Property 'xxx' does not exist on type '{}'**

**问题描述：**
```typescript
error TS2339: Property 'stat' does not exist on type '{}'.
```

**原因：** 第三方库的类型定义不完整，缺少插槽 props 的类型定义。

**解决方案：** 创建类型声明文件

1. 在 `src/types/` 目录下创建类型声明文件
2. 使用 `declare module` 扩展模块类型
3. 定义完整的组件类型，包括插槽 props

**示例：**
```typescript
// src/types/library-name.d.ts
declare module 'library-name' {
  export const Component: DefineComponent<...>;
}
```

**错误 2: 模板中的类型错误**

**问题描述：**
```typescript
error TS2339: Property 'xxx' does not exist on type 'never'.
```

**原因：** TypeScript 无法推断模板中变量的类型。

**解决方案：**

1. **方案 1（推荐）**：创建类型声明文件
   - 为第三方库定义完整的类型
   - 保持类型安全

2. **方案 2（临时）**：使用类型断言
   ```vue
   <template>
     {{ (data as any).property }}
   </template>
   ```
   - 注意：这会失去类型安全，不推荐长期使用

3. **方案 3（不推荐）**：禁用模板类型检查
   ```json
   {
     "vueCompilerOptions": {
       "skipTemplateCodegen": true
     }
   }
   ```
   - 注意：这会失去所有模板类型检查

**错误 3: Cannot find module 'xxx'**

**问题描述：**
```typescript
error TS2307: Cannot find module 'library-name' or its corresponding type declarations.
```

**原因：** TypeScript 无法找到模块的类型定义。

**解决方案：**

1. 安装类型定义包（如果存在）：
   ```bash
   npm install --save-dev @types/library-name
   ```

2. 创建类型声明文件：
   ```typescript
   // src/types/library-name.d.ts
   declare module 'library-name' {
     export const something: any;
   }
   ```

3. 在 tsconfig.json 中包含类型声明目录：
   ```json
   {
     "include": ["src/types/**/*"]
   }
   ```

#### 最佳实践

**1. 优先使用类型声明文件**

- 为第三方库创建完整的类型声明
- 避免在代码中使用 `as any`
- 保持类型安全和 IDE 智能提示

**2. 合理配置严格程度**

- 根据项目需求调整 `strict` 选项
- 逐步启用严格检查，避免一次性引入过多错误
- 使用 `noImplicitAny` 和 `strictNullChecks` 提高代码质量

**3. 定期运行类型检查**

- 在提交代码前运行 `npm run typecheck`
- 将类型检查集成到 CI/CD 流程
- 及时修复类型错误，避免积累

**4. 利用 IDE 类型提示**

- 使用 VS Code 等支持 TypeScript 的编辑器
- 充分利用自动补全和类型提示
- 在开发时及时发现类型错误

### 10. Extension.js 配置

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

<script setup lang="ts">
import { ref } from 'vue';

const value = ref<string>('');

const handleClick = (): void => {
  console.log('点击事件');
};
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

### 组件引入示例：
```vue
<template>
  <responsive-button-group
    ref="buttonGroupRef"
    :buttons="buttons"
    :min-visible-buttons="2"
    @button-click="handleButtonClick"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ResponsiveButtonGroup from '@/components/ResponsiveButtonGroup/index.vue';
import type { ButtonConfig } from '@/components/ResponsiveButtonGroup/types';

const buttonGroupRef = ref<InstanceType<typeof ResponsiveButtonGroup> | null>(null);

const buttons: ButtonConfig[] = [
  {
    id: 'format',
    icon: '✨',
    label: '格式化',
    title: '格式化',
    action: () => console.log('格式化')
  },
  {
    id: 'compress',
    icon: '📦',
    label: '压缩',
    title: '压缩',
    action: () => console.log('压缩')
  }
];

const handleButtonClick = (btn: ButtonConfig): void => {
  console.log('按钮点击:', btn);
};
</script>
```

### 独立样式文件使用示例：
```vue
<template>
  <div class="json-format-container">
    <!-- 内容 -->
  </div>
</template>

<script setup lang="ts">
// 不在这里导入样式文件！
// import './JsonFormatApp.scss'; ❌ 错误
</script>

<!-- 正确：在 style 块中使用 @use 导入 -->
<style lang="scss">
@use 'JsonFormatApp' as *;
</style>
```

### 深度选择器使用示例：
```vue
<template>
  <div class="my-component">
    <vue-json-pretty :data="data" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import VueJsonPretty from 'vue-json-pretty';

const data = ref({ key: 'value' });
</script>

<style lang="scss" scoped>
// 使用 :deep() 覆盖第三方组件样式
:deep(.vjs-tree-node:hover) {
  background-color: var(--bg-hover);
}

// 使用 CSS 变量实现主题适配
:global(body) {
  --third-party-bg: unset;
}

:global(body.dark) {
  --third-party-bg: rgba(59, 130, 246, 0.15);
}

:deep(.third-party-component) {
  background-color: var(--third-party-bg, #e6f7ff) !important;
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
