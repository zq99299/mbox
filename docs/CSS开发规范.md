# CSS 开发规范

本文档定义了 mbox 项目的 CSS/SCSS 开发规范，基于 Dart Sass 1.80.0+ 的 `@use` / `@forward` 模块系统。

## 目录

- [核心原则](#核心原则)
- [项目结构](#项目结构)
- [全局样式管理](#全局样式管理)
- [组件样式规范](#组件样式规范)
- [主题定制](#主题定制)
- [命名规范](#命名规范)
- [性能优化](#性能优化)
- [代码审查清单](#代码审查清单)

## 核心原则

- **高内聚**：组件样式与组件逻辑尽量集中管理
- **低耦合**：全局样式与组件样式分离，避免相互污染
- **模块化**：使用 `@use` / `@forward` 明确依赖关系
- **可维护**：清晰的目录结构、命名规范与注释
- **高性能**：合理控制打包体积，避免样式冗余

## 项目结构

```
src/
├── styles/                        # 全局样式目录
│   ├── variables.scss             # 设计令牌（颜色、字体、间距等）
│   ├── mixins.scss                # 混合宏（可复用的样式块）
│   ├── functions.scss             # 自定义 SCSS 函数
│   ├── reset.scss                 # 浏览器样式重置
│   ├── global.scss                # 全局通用样式
│   └── index.scss                 # 模块统一导出入口
└── components/                    # 通用组件目录
    └── ComponentName.vue          # 组件文件（内联样式）
```

## 全局样式管理

### 设计令牌（variables.scss）

所有可配置的设计变量集中定义：

```scss
// 主题色
$primary-color: #409eff !default;
$success-color: #67c23a !default;
$warning-color: #e6a23c !default;
$danger-color: #f56c6c !default;

// 字体
$font-family-base: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif !default;
$font-size-base: 14px !default;
$font-size-sm: 12px !default;
$font-size-lg: 16px !default;

// 间距
$spacing-unit: 8px !default;
$spacing-xs: $spacing-unit !default;
$spacing-sm: $spacing-unit * 2 !default;
$spacing-md: $spacing-unit * 3 !default;
$spacing-lg: $spacing-unit * 4 !default;

// 响应式断点
$breakpoint-sm: 576px !default;
$breakpoint-md: 768px !default;
$breakpoint-lg: 992px !default;
$breakpoint-xl: 1200px !default;
```

### 混合宏（mixins.scss）

定义可复用的样式片段：

```scss
// 清除浮动
@mixin clearfix {
  &::after {
    content: '';
    display: table;
    clear: both;
  }
}

// 单行文本溢出省略
@mixin text-ellipsis {
  overflow: hidden;
  text-text-overflow: ellipsis;
  white-space: nowrap;
}

// 多行文本溢出省略
@mixin line-clamp($lines: 2) {
  display: -webkit-box;
  -webkit-line-clamp: $lines;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

// 响应式断点
@mixin respond-to($breakpoint) {
  @if $breakpoint == sm {
    @media (min-width: $breakpoint-sm) { @content; }
  } @else if $breakpoint == md {
    @media (min-width: $breakpoint-md) { @content; }
  } @else if $breakpoint == lg {
    @media (min-width: $breakpoint-lg) { @content; }
  } @else if $breakpoint == xl {
    @media (min-width: $breakpoint-xl) { @content; }
  }
}
```

### 自定义函数（functions.scss）

用于复杂计算：

```scss
// px 转 rem（基准 16px）
@function px2rem($px) {
  @return $px / 16px * 1rem;
}
```

### 模块统一导出（index.scss）

使用 `@forward` 将多个模块的成员集中转发：

```scss
@forward 'variables';
@forward 'mixins';
@forward 'functions';
```

### 全局样式输出

这些文件包含实际的 CSS 规则，需要在入口文件中引入：

```scss
// reset.scss
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

// global.scss
body {
  font-family: $font-family-base;
}
```

在入口文件中引入：

```js
import './styles/reset.scss'
import './styles/global.scss'
```

### 全局资源的自动注入

通过构建工具自动注入 `@use` 语句：

#### Vite（vite.config.js）

```js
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

**注意**：
- `as *` 将模块中所有成员直接引入到当前作用域
- 组件中可直接使用 `$primary-color` 等变量
- 确保 `index.scss` 中仅包含 `@forward`，不会产生重复的 CSS 输出

## 组件样式规范

### 样式作用域选择原则

根据组件类型选择是否使用 `scoped`：

#### 1. 通用组件（src/components/）
- **必须使用 `<style lang="scss" scoped>`**
- 组件会被多个地方复用，需要样式隔离
- 避免污染全局样式

#### 2. 工具页面（src/tools/）
- **不使用 `scoped`，直接写全局样式**
- 每个工具是独立的入口页面，不会被复用
- 不需要样式隔离
- 简化第三方组件样式覆盖

### 默认方式：内联样式

绝大多数组件应将样式直接写在 `.vue` 文件的 `<style>` 块中：

```vue
<template>
  <div class="my-component">
    <h1 class="title">标题</h1>
  </div>
</template>

<style lang="scss" scoped>
.my-component {
  padding: $spacing-md;

  .title {
    font-size: $font-size-lg;
    color: $primary-color;
    @include text-ellipsis;
  }
}
</style>
```

**优点**：
- 组件逻辑、模板、样式高度内聚
- `scoped` 自动生成唯一属性选择器，避免样式污染
- 热更新效率高

### 何时使用独立样式文件

当遇到以下情况时，可以考虑将组件样式提取到单独的 `.scss` 文件中：

- 样式代码量超过 200 行
- 样式需要被多个组件复用
- 团队强制要求样式与逻辑物理分离

### 独立样式文件的引用方式

**通用组件（需要 scoped）**：

为了让独立的 SCSS 文件具有 scoped 效果，必须在组件的 `<style lang="scss" scoped>` 块中使用 `@use` 导入：

```vue
<template>
  <div class="my-component">...</div>
</template>

<style lang="scss" scoped>
@use "MyComponent" as *;
</style>
```

**工具页面（不需要 scoped）**：

工具页面可以直接导入独立的 SCSS 文件，不需要 scoped：

```vue
<template>
  <div class="my-component">...</div>
</template>

<style lang="scss">
@use "MyComponent" as *;
</style>
```

**重要规则**：

1. **在组件内导入单文件 SCSS 以实现 scoped 效果**
   - 在 `<style lang="scss" scoped>` 块中使用 `@use` 导入独立的 SCSS 文件
   - 这样导入可以让独立的 SCSS 文件具有 scoped 效果，避免样式污染
   - 示例：`<style lang="scss" scoped> @use "JsonFormatApp" as *; </style>`

2. **script.ts 中不能直接导入单文件 SCSS**
   - 在 `<script setup>` 或 `<script>` 标签中不要直接导入单文件 SCSS 文件
   - 如果在 script 中导入单文件 SCSS，会构建成全局样式，失去 scoped 效果
   - 仅在需要全局样式时才在 script 中导入（如第三方组件的样式文件）
   - 错误示例：`import './MyComponent.scss'` ❌
   - 正确示例：`import 'vue-json-pretty/lib/styles.css'` ✅（第三方全局样式）

3. **使用 `:deep()` 穿透 scoped 样式覆盖第三方组件**
   - 对于 scoped 后，想要穿透样式去覆盖第三方组件样式，使用 `:deep()` 语法
   - 示例：
     ```scss
     <style lang="scss" scoped>
     :deep(.vjs-tree-node) {
       background-color: transparent !important;
     }
     </style>
     ```

**注意事项**：
- 不要使用 `<style src>` 属性引用独立 SCSS 文件，这种方式在某些情况下可能导致 scoped 失效
- 在 scoped 样式块中使用 `@use` 是推荐的最佳实践
- 确保 SCSS 文件路径正确（相对路径或绝对路径）
- 使用 `as *` 将模块中所有成员直接引入到当前作用域

### 命名规范

- **类名采用 BEM 命名法**（Block__Element--Modifier）：
  ```scss
  .card {
    &__title { ... }
    &__content { ... }
    &--large { ... }
  }
  ```
- 全局工具类统一放在 `global.scss`，并添加 `u-` 前缀区分（如 `u-text-center`）

### 深度选择器

当需要修改第三方 UI 库的组件样式时，使用 `:deep()` 伪类：

```scss
<style lang="scss" scoped>
:deep(.el-button) {
  background-color: $primary-color;
}
</style>
```

### 覆盖第三方组件样式的最佳实践

#### 场景 1：需要覆盖第三方样式且兼容主题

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

**工作原理**：
- `:global(body)` 定义全局变量，值为 `unset`
- `:global(body.dark)` 在暗色模式下覆盖变量值
- `var(--variable, fallback)` 使用变量值，如果变量是 `unset` 则使用回退值
- 回退值应该是第三方组件的默认值

#### 场景 2：不需要兼容主题的第三方样式覆盖

如果不需要兼容主题，可以直接使用 `:deep()`：

```vue
<style lang="scss" scoped>
:deep(.third-party-component) {
  background-color: var(--accent);
}
</style>
```

#### 场景 3：全局第三方样式（不使用 scoped）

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

**方式 2：不加 scoped 属性**
```vue
<style lang="scss">
// 全局样式，不加 scoped
.third-party-component {
  background-color: var(--accent);
}
</style>
```

**注意**：这种方式会污染全局样式，仅在明确需要全局样式时使用。

## 主题定制

### 结合 CSS 变量与 SCSS 变量

将设计令牌同时定义为 SCSS 变量和 CSS 变量：

```scss
// variables.scss
$primary-color: #409eff !default;
:root {
  --primary-color: #{$primary-color};
}
```

组件中使用 CSS 变量：

```scss
.button {
  background-color: var(--primary-color);
}
```

### 多主题切换（运行时）

使用 CSS 变量实现运行时动态主题切换：

```scss
// global.scss
.theme-light {
  --bg-color: #fff;
  --text-color: #333;
}
.theme-dark {
  --bg-color: #333;
  --text-color: #fff;
}
```

切换主题：

```js
document.documentElement.className = 'theme-dark'
```

## 命名规范

### CSS 变量命名

- 背景色：`--bg-*`（如 `--bg-page`、`--bg-card`）
- 文字色：`--text-*`（如 `--text-primary`、`--text-secondary`）
- 边框色：`--border-*`（如 `--border-light`、`--border-dark`）
- 强调色：`--accent`、`--accent-hover`、`--accent-light`
- 状态色：`--success`、`--danger`、`--warning`、`--info`

### SCSS 变量命名

- 使用 kebab-case（如 `$primary-color`、`$font-size-base`）
- 使用 `!default` 标记可覆盖的变量
- 按类别分组（颜色、字体、间距等）

### 类名命名

- 使用 BEM 命名法
- 使用 kebab-case
- 避免使用缩写（除非是通用缩写）

## 性能优化

1. **避免重复导入**：`@use` 模块只会被编译一次
2. **自动注入仅包含轻量资源**：只包含变量、混合、函数，不包含实际 CSS 规则
3. **按需加载第三方 UI 库样式**
4. **合理使用 `@extend` 与 `@include`**：`@extend` 可能导致生成的 CSS 体积膨胀，谨慎使用
5. **生产环境压缩**：构建工具默认会压缩 CSS
6. **使用 CSS 变量进行动态交互**：频繁变化的样式应使用 CSS 变量

## 代码审查清单

在提交代码前，请确认以下事项：

- [ ] 组件样式是否使用了 `scoped`（除非明确需要全局样式）？
- [ ] 是否使用了 `@import` 加载 SCSS 文件？（应使用 `@use`）
- [ ] 全局资源是否通过 `@forward` 统一导出？
- [ ] 自定义类名是否符合 BEM 规范？
- [ ] 是否避免了不必要的 `@extend` 导致样式膨胀？
- [ ] 是否合理使用了 CSS 变量实现动态主题？
- [ ] 独立样式文件是否只在必要场景使用？
- [ ] 是否已通过 stylelint 检查？

## 相关文档

- [项目开发规范](项目开发规范.md) - 项目整体开发规范
- [通用组件文档](通用组件文档/) - 通用组件的使用文档

本文档最后更新于：2026-03-23
