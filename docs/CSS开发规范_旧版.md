# Vue + SCSS 样式开发规范（基于 Dart Sass 模块系统）

> 本规范基于 **Dart Sass 1.80.0+** 版本，采用 `@use` / `@forward` 模块系统，`@import` 已弃用。新项目必须遵循此规范，现有项目建议逐步迁移。

---

## 一、背景与目标

本规范旨在统一 Vue 项目中 SCSS 样式的组织方式、编写规范与维护标准，利用最新的 Sass 模块系统提升代码的可读性、可维护性与复用性，避免全局命名冲突，优化编译性能。

**核心原则**：
- **高内聚**：组件样式与组件逻辑尽量集中管理。
- **低耦合**：全局样式与组件样式分离，避免相互污染。
- **模块化**：使用 `@use` / `@forward` 明确依赖关系，消除隐式依赖。
- **可维护**：清晰的目录结构、命名规范与注释。
- **高性能**：合理控制打包体积，避免样式冗余。

---

## 二、项目结构与目录规范

推荐使用以下目录结构管理全局样式资源：

```
src/
├── styles/                        # 全局样式目录
│   ├── variables.scss             # 设计令牌（颜色、字体、间距等）
│   ├── mixins.scss                # 混合宏（可复用的样式块）
│   ├── functions.scss             # 自定义 SCSS 函数
│   ├── reset.scss                 # 浏览器样式重置（如 normalize.css 或自定义重置）
│   ├── global.scss                # 全局通用样式（如 body、通用工具类）
│   └── index.scss                 # 模块统一导出入口（仅 @forward，不输出 CSS）
├── assets/                        # 静态资源（图片、字体等）
├── components/                    # 通用组件目录
│   ├── Button/
│   │   ├── Button.vue             # 组件主文件
│   │   └── Button.scss            # （可选）组件样式独立文件
│   └── ...
```

**说明**：
- 全局样式资源通过 `index.scss` 集中导出，供其他模块通过 `@use` 引用。
- 实际产生 CSS 的样式（`reset.scss`、`global.scss`）需单独在 `main.js` 中引入，或通过 `@import` 在入口文件中引入（注意：这里 `@import` 仅用于 CSS 输出，不用于加载 Sass 成员）。
- 组件样式优先写在 `.vue` 文件的 `<style>` 块内，仅在特定场景下允许独立为 `.scss` 文件。

---

## 三、全局样式管理

### 3.1 设计令牌（`variables.scss`）

所有可配置的设计变量均应集中定义，推荐使用 `!default` 标志，以便后续主题覆盖。

```scss
// ====================================
// 主题色
// ====================================
$primary-color: #409eff !default;
$success-color: #67c23a !default;
$warning-color: #e6a23c !default;
$danger-color: #f56c6c !default;

// ====================================
// 字体
// ====================================
$font-family-base: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif !default;
$font-size-base: 14px !default;
$font-size-sm: 12px !default;
$font-size-lg: 16px !default;

// ====================================
// 间距
// ====================================
$spacing-unit: 8px !default;
$spacing-xs: $spacing-unit !default;      // 8px
$spacing-sm: $spacing-unit * 2 !default;  // 16px
$spacing-md: $spacing-unit * 3 !default;  // 24px
$spacing-lg: $spacing-unit * 4 !default;  // 32px

// ====================================
// 响应式断点
// ====================================
$breakpoint-sm: 576px !default;
$breakpoint-md: 768px !default;
$breakpoint-lg: 992px !default;
$breakpoint-xl: 1200px !default;
```

### 3.2 混合宏（`mixins.scss`）

定义可复用的样式片段，支持参数化。内部可使用 `@use` 引用其他模块。

```scss
@use 'sass:meta';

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
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 多行文本溢出省略（需指定行数）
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

### 3.3 自定义函数（`functions.scss`）

用于复杂计算，如单位转换。函数应无副作用。

```scss
// px 转 rem（基准 16px）
@function px2rem($px) {
  @return $px / 16px * 1rem;
}
```

### 3.4 模块统一导出（`index.scss`）

使用 `@forward` 将多个模块的成员集中转发，方便其他文件通过单一入口引用。

```scss
// styles/index.scss
@forward 'variables';
@forward 'mixins';
@forward 'functions';
```

### 3.5 全局样式输出（`reset.scss` / `global.scss`）

这些文件包含实际的 CSS 规则，不应通过 `@forward` 导出。需要在 `main.js` 中直接引入。

```scss
// reset.scss
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

// global.scss
body {
  font-family: $font-family-base;  // 注意：这里无法直接使用变量，因为该文件不通过 @use 引入
}
```

**建议**：`global.scss` 中如需使用变量，可改用 CSS 自定义属性，或将其作为普通 SCSS 文件，在 `main.js` 引入前先通过构建工具注入变量。

一种更简单的方案：将全局 CSS 放在单独的入口文件 `index.scss` 中，但这样会与模块导出冲突。推荐做法是：

- `styles/index.scss` 只负责 `@forward` 导出，不输出 CSS。
- 另外创建 `styles/entry.scss`，用于 `@import`（或 `@use`）所有需要输出 CSS 的文件，然后在 `main.js` 中引入 `entry.scss`。

但为了简化，本规范建议将 `reset.scss` 和 `global.scss` 直接通过 `@import` 在 `main.js` 中引入，或者保留传统的 CSS 引入方式。

**在 main.js 中：**

```js
import './styles/reset.scss'
import './styles/global.scss'
```

### 3.6 全局资源的自动注入

为避免每个组件手动 `@use` 全局资源，通过构建工具自动注入 `@use` 语句。

#### Vue CLI（vue.config.js）

```js
module.exports = {
  css: {
    loaderOptions: {
      sass: {
        additionalData: `@use "@/styles/index.scss" as *;`
      }
    }
  }
}
```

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
- `as *` 将模块中所有成员（变量、混合、函数）直接引入到当前作用域，组件中可直接使用 `$primary-color` 等。
- 如果希望保留命名空间，可省略 `as *`，使用时写成 `variables.$primary-color`。但为了简洁，推荐 `as *`。
- 自动注入的代码会出现在每个 `<style>` 块的最前面，因此确保 `index.scss` 中仅包含 `@forward`，不会产生重复的 CSS 输出。

---

## 四、组件样式规范

### 4.1 默认方式：内联样式

**绝大多数组件应将样式直接写在 `.vue` 文件的 `<style>` 块中**，利用 `scoped` 实现样式隔离。由于全局资源已自动注入，可直接使用变量和混合。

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
- 组件逻辑、模板、样式高度内聚，开发时无需切换文件。
- `scoped` 自动生成唯一属性选择器，避免样式污染。
- 热更新效率高。

### 4.2 何时允许将样式独立为单独文件？

当遇到以下情况时，可以考虑将组件样式提取到单独的 `.scss` 文件中：

- **样式代码量超过 200 行**，影响组件主文件可读性。
- **样式需要被多个组件复用**（但更推荐提取为全局混合或组件库）。
- **团队强制要求样式与逻辑物理分离**。
- **使用 CSS Modules**（此时独立文件是自然选择）。

### 4.3 独立样式文件的引用方式（基于模块系统）

#### 方式一：`<style src>` 属性（推荐）

```vue
<template>
  <div class="my-component">...</div>
</template>

<style src="./MyComponent.scss" lang="scss" scoped></style>
```

独立样式文件内部可以使用 `@use` 引用全局资源（如果未自动注入，则需手动 `@use`）：

```scss
// MyComponent.scss
@use '@/styles/index.scss' as *;

.my-component {
  padding: $spacing-md;
}
```

如果已通过构建工具自动注入，则无需再写 `@use`，直接使用变量即可。

#### 方式二：在 `<style>` 块中使用 `@use` 导入

```vue
<style lang="scss" scoped>
@use './MyComponent.scss' as *;
</style>
```

这种写法会导入独立文件中的样式，但无法同时编写内联样式。如果需要混合，可以将独立文件中的内容作为混合导出，然后在 `<style>` 中 `@include`。

**注意**：不再使用 `@import` 来加载 SCSS 文件。

### 4.4 命名规范

- **类名采用 BEM 命名法**（Block__Element--Modifier），提高语义化与可维护性。
  ```scss
  .card {
    &__title { ... }
    &__content { ... }
    &--large { ... }
  }
  ```
- 全局工具类（如 `.text-center`）统一放在 `global.scss`，并添加 `u-` 前缀区分（如 `u-text-center`）。

### 4.5 深度选择器

当需要修改第三方 UI 库（如 Element Plus、Vant）的组件样式时，使用 `:deep()` 伪类（Vue 3）或 `::v-deep`（Vue 2）穿透 `scoped` 限制。

```scss
<style lang="scss" scoped>
:deep(.el-button) {
  background-color: $primary-color;
}
</style>
```

避免使用已废弃的 `::v-deep` 或 `/deep/`。

---

## 五、主题定制

### 5.1 结合 CSS 变量与 SCSS 变量

将设计令牌同时定义为 SCSS 变量（编译时）和 CSS 变量（运行时），实现动态主题切换。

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

### 5.2 多主题切换（配置化主题）

Sass 模块系统支持通过 `@use ... with` 配置变量值，实现不同主题的编译。

**定义可配置的模块：**

```scss
// styles/variables.scss
$primary-color: #409eff !default;
$background-color: #fff !default;
```

**主题入口文件：**

```scss
// themes/dark.scss
@use '../styles/variables' with (
  $primary-color: #fff,
  $background-color: #000,
);
@use '../components/button';   // 使用已配置的变量
```

**组件内部引用变量：**

```scss
// components/button.scss
@use '../styles/variables' as vars;

.button {
  color: vars.$primary-color;
  background: vars.$background-color;
}
```

如果使用自动注入，且希望支持主题切换，建议在组件中保留命名空间（即不使用 `as *`），以便在主题文件中覆盖变量。

### 5.3 运行时主题切换

如需运行时动态切换主题（不重新编译），推荐使用 CSS 变量方案。在根元素上切换类名即可。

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

```js
// 切换主题
document.documentElement.className = 'theme-dark'
```

---

## 六、性能优化

1. **避免重复导入**  
   `@use` 模块只会被编译一次，避免了 `@import` 重复导入导致的冗余。

2. **自动注入仅包含轻量资源**  
   `additionalData` 中注入的模块应只包含变量、混合、函数，不包含实际 CSS 规则，防止每个组件都输出重复样式。

3. **按需加载第三方 UI 库样式**  
   使用 `unplugin-vue-components` 或 `babel-plugin-import` 实现按需引入，避免打包全量样式。

4. **合理使用 `@extend` 与 `@include`**
    - `@extend` 会将选择器合并，可能导致生成的 CSS 体积膨胀，谨慎使用。
    - 若混合宏内容较大且多次调用，可考虑提取为独立类，在模板中复用。

5. **生产环境压缩**  
   构建工具（Vue CLI / Vite）默认会通过 `cssnano` 压缩 CSS，无需额外配置。

6. **使用 CSS 变量进行动态交互**  
   频繁变化的样式（如 hover 动画）应使用 CSS 变量，避免编译时固定值。

---

## 九、代码审查清单

在提交代码前，请确认以下事项：

- [ ] 组件样式是否使用了 `scoped`（除非明确需要全局样式）？
- [ ] 是否使用了 `@import` 加载 SCSS 文件？（应使用 `@use`）
- [ ] 全局资源是否通过 `@forward` 统一导出，并正确自动注入？
- [ ] 自定义类名是否符合 BEM 规范？
- [ ] 是否避免了不必要的 `@extend` 导致样式膨胀？
- [ ] 是否合理使用了 CSS 变量实现动态主题？
- [ ] 独立样式文件是否只在必要场景使用（超大组件、CSS Modules）？
- [ ] 是否已通过 `stylelint` 检查？

---

## 十、附录：示例代码

### 场景一：常规组件（样式内联，全局资源自动注入）

```vue
<!-- Button.vue -->
<template>
  <button class="btn" :class="`btn--${type}`">
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.btn {
  display: inline-flex;
  padding: $spacing-sm $spacing-md;
  font-size: $font-size-base;
  border-radius: 4px;
  cursor: pointer;
  
  &--primary {
    background-color: $primary-color;
    color: #fff;
  }
  
  &:hover {
    opacity: 0.8;
  }
}
</style>
```

### 场景二：独立样式文件（超大组件）

```vue
<!-- ComplexTable.vue -->
<template>
  <div class="complex-table">...</div>
</template>

<style src="./ComplexTable.scss" lang="scss" scoped></style>
```

```scss
/* ComplexTable.scss */
.complex-table {
  width: 100%;
  // 超过200行样式...
}
```

### 场景三：配置化主题（编译时）

```scss
// themes/dark.scss
@use '../styles/variables' with (
  $primary-color: #fff,
  $background-color: #000,
);
@use '../components/button';
```

---

本规范自发布之日起执行，团队成员应严格遵守。如有异议或改进建议，请及时反馈至技术委员会。