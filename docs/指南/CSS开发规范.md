# CSS 开发规范

本文档定义了 mbox 项目的 CSS/SCSS 开发规范，包括代码组织方式、模块化规范、样式作用域等。

**设计令牌（颜色、字体、间距等）请参考 [设计规范](../参考/DESIGN_SYSTEM.md)。**

## 核心原则

- **高内聚**：组件样式与组件逻辑尽量集中管理
- **低耦合**：全局样式与组件样式分离，避免相互污染
- **模块化**：使用 `@use` / `@forward` 明确依赖关系
- **可维护**：清晰的目录结构、命名规范与注释
- **高性能**：合理控制打包体积，避免样式冗余

## 项目结构

```
src/styles/
├── variables.scss     # 设计令牌（遵循 DESIGN_SYSTEM.md）
├── mixins.scss        # 混合宏（可复用的样式块）
├── functions.scss     # 自定义 SCSS 函数
├── reset.scss         # 浏览器样式重置
├── global.scss        # 全局通用样式
└── index.scss         # 模块统一导出入口
```

### 文件说明

| 文件 | 说明 |
|------|------|
| `variables.scss` | 设计令牌定义，包括颜色、字体、间距等 |
| `mixins.scss` | 可复用的样式混合宏 |
| `functions.scss` | 自定义 SCSS 函数 |
| `reset.scss` | 浏览器默认样式重置 |
| `global.scss` | 全局通用样式，如标题、按钮、卡片等 |
| `index.scss` | 统一导出入口，使用 `@forward` 导出所有模块 |

## 设计令牌

设计令牌（颜色、字体、间距、圆角、阴影等）在 [设计规范](../参考/DESIGN_SYSTEM.md) 中详细定义。

实际代码实现请参考 `src/styles/variables.scss`。

### 使用示例

```scss
@use '@/styles' as *;

.component {
  color: $brand-primary;
  font-size: $font-size-body;
  padding: $spacing-4;
  border-radius: $radius-md;
  box-shadow: $shadow-sm;
}
```

## 组件样式规范

### 通用组件（src/components/）

- **必须使用 `<style lang="scss" scoped>`**
- 确保样式隔离，避免污染全局样式
- 使用全局 CSS 变量（`--bg-*`、`--text-*`、`--accent` 等）

```vue
<template>
  <div class="component">
    <!-- 组件内容 -->
  </div>
</template>

<script setup lang="ts">
// 组件逻辑
</script>

<style lang="scss" scoped>
@use '@/styles' as *;

.component {
  padding: $spacing-4;
  background: var(--bg-primary);
  color: var(--text-primary);
  border-radius: $radius-md;
}
</style>
```

### 工具页面（src/tools/）

- **不使用 `scoped`，直接写全局样式**
- 每个工具是独立的入口页面，不需要样式隔离

```vue
<template>
  <div class="tool-container">
    <!-- 工具内容 -->
  </div>
</template>

<script setup lang="ts">
// 工具逻辑
</script>

<style lang="scss">
@use '@/styles' as *;

.tool-container {
  padding: $spacing-4;
  // 工具样式
}
</style>
```

### 独立样式文件

对于复杂的组件或工具，可以将样式提取到独立的 `.scss` 文件中：

```
src/tools/mbox-json/
├── JsonFormatApp.vue
└── JsonFormatApp.scss
```

**通用组件**：
```vue
<style lang="scss" scoped>
@use './ComponentName.scss' as *;
</style>
```

**工具页面**：
```vue
<style lang="scss">
@use './ToolName.scss' as *;
</style>
```

### 深度选择器

使用 `:deep()` 穿透 scoped 样式覆盖第三方组件：

```scss
<style lang="scss" scoped>
.component {
  // 覆盖第三方组件样式
  :deep(.third-party-class) {
    background-color: var(--accent);
    color: var(--text-on-accent);
  }
}
</style>
```

## Sass 模块化

### @use 和 @forward

使用 Dart Sass 1.80.0+ 的 `@use` / `@forward` 模块系统：

```scss
// 导入模块
@use 'variables' as *;
@use 'mixins' as *;

// 导出模块
@forward 'variables';
@forward 'mixins';
```

### 常用混合宏

```scss
// 文本溢出省略
@include text-ellipsis;

// 多行文本溢出
@include line-clamp(2);

// 响应式断点
@include respond-to(mobile) {
  // 移动端样式
}

// 卡片基础样式
@include card-base;

// 按钮基础样式
@include btn-base;
```

### 自定义函数

```scss
// 使用自定义函数
.component {
  font-size: px-to-rem(16);
  margin: spacing(4);
}
```

## 主题支持

使用 CSS 变量实现主题切换，详见 [设计规范](../参考/DESIGN_SYSTEM.md)。

### 主题变量

```scss
:root {
  // 浅色主题
  --bg-primary: #ffffff;
  --text-primary: #1f2937;
  --accent: #3b82f6;
}

[data-theme='dark'] {
  // 深色主题
  --bg-primary: #1f2937;
  --text-primary: #f9fafb;
  --accent: #60a5fa;
}
```

### 使用主题变量

```scss
.component {
  background: var(--bg-primary);
  color: var(--text-primary);
}
```

## 性能优化

### 1. 避免重复导入

`@use` 模块只会被编译一次，不会产生重复代码：

```scss
// ✅ 正确：每个文件只导入一次
@use '@/styles' as *;

// ❌ 错误：多次导入同一模块
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
```

### 2. 自动注入轻量资源

只包含变量、混合、函数的文件不会增加打包体积：

```scss
// 这些只会增加编译时依赖，不会增加输出体积
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
```

### 3. 按需加载第三方 UI 库样式

```scss
// ✅ 正确：只导入需要的组件样式
@use 'library/components/button';

// ❌ 错误：导入整个库的样式
@use 'library';
```

### 4. 合理使用 @extend 与 @include

```scss
// ✅ 推荐：使用 @include（更安全）
.component {
  @include card-base;
}

//   谨慎使用：@extend 可能导致意外的样式继承
.component {
  @extend %card-base;
}
```

### 5. 生产环境压缩

确保生产构建时启用 CSS 压缩：

```javascript
// vite.config.ts
export default {
  build: {
    cssMinify: true
  }
}
```

### 6. 使用 CSS 变量进行动态交互

```scss
// ✅ 正确：使用 CSS 变量
.component {
  --local-spacing: #{$spacing-4};
  padding: var(--local-spacing);
  
  &.compact {
    --local-spacing: #{$spacing-2};
  }
}

// ❌ 避免：使用 JavaScript 动态修改样式
```

## 代码审查清单

详细的设计规范检查请参考 [设计规范检查清单](../参考/DESIGN_CHECKLIST.md)。

### 基本检查

- [ ] 是否使用了设计令牌而不是硬编码值？
- [ ] 是否正确使用了 `scoped`？
- [ ] 是否避免了 `!important`？
- [ ] 是否遵循了命名规范？
- [ ] 是否有必要的注释？

### 性能检查

- [ ] 是否避免了重复导入？
- [ ] 是否按需加载第三方库样式？
- [ ] 是否使用了 CSS 变量进行动态交互？

### 主题检查

- [ ] 是否使用了 CSS 变量支持主题切换？
- [ ] 是否在深色主题下测试过？

## 相关资源

- [设计规范](../参考/DESIGN_SYSTEM.md) - UI 设计规范
- [设计规范检查清单](../参考/DESIGN_CHECKLIST.md) - 设计规范检查清单
- [Vue组件开发规范](Vue组件开发规范.md) - Vue 组件开发规范
