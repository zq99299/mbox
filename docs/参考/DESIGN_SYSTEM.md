# MBOX 开发者工具设计系统

## 概述

MBOX 是一个开发者工具集浏览器扩展，采用现代蓝紫渐变风格。本文档定义了 MBOX 的设计规范，旨在建立清晰、一致、易维护的设计系统。

## 设计原则

1. **现代科技感** - 使用蓝紫渐变作为品牌特色，体现工具的专业性
2. **克制使用渐变** - 渐变仅用于品牌元素和重要 CTA，避免过度装饰
3. **一致性** - 统一色彩、字体、间距、圆角、阴影的使用
4. **可访问性** - 确保足够的对比度和清晰的交互反馈
5. **响应式** - 适配不同屏幕尺寸

---

## 1. 色彩系统

### 1.1 品牌色

品牌色用于 Logo、品牌元素和重要视觉焦点。

```scss
// 品牌主色
$brand-primary: #3b82f6;    // 蓝色
$brand-secondary: #8b5cf6;  // 紫色
$brand-tertiary: #ec4899;   // 粉色

// 品牌渐变
$gradient-brand: linear-gradient(135deg, $brand-primary 0%, $brand-secondary 100%);
$gradient-cta: linear-gradient(135deg, $brand-primary 0%, $brand-secondary 50%, $brand-tertiary 100%);
```

**使用场景**:
- ✅ Logo 图标
- ✅ 重要 CTA 按钮（如"开始使用"、"购买"）
- ❌ 卡片背景
- ❌ 装饰条
- ❌ 普通按钮

### 1.2 交互色

交互色用于按钮、链接、交互元素。

```scss
// 交互主色
$accent-color: #3b82f6;
$accent-hover: #2563eb;
$accent-active: #1d4ed8;
$accent-light: #eff6ff;
```

**使用场景**:
- 主要按钮背景
- 链接颜色
- 焦点状态
- 激活状态

### 1.3 功能色

功能色用于状态提示。

```scss
// 功能色
$success-color: #10b981;    // 成功 - 绿色
$danger-color: #ef4444;     // 危险 - 红色
$warning-color: #f59e0b;    // 警告 - 橙色
$info-color: #06b6d4;       // 信息 - 青色
```

**使用场景**:
- 成功/完成状态
- 错误/危险操作
- 警告提示
- 信息提示

### 1.4 背景色

#### 浅色主题
```scss
$bg-page: #f4f5f7;          // 页面背景
$bg-card: #ffffff;          // 卡片背景
$bg-code: #fafbfc;          // 代码背景
$bg-hover: #f1f5f9;         // 悬停背景
$bg-active: #eef2ff;        // 激活背景
```

#### 深色主题
```scss
$bg-page-dark: #111827;     // 页面背景
$bg-card-dark: #1f2937;     // 卡片背景
$bg-code-dark: #18212f;     // 代码背景
$bg-hover-dark: #2d3a4b;    // 悬停背景
$bg-active-dark: #1e3a8a;   // 激活背景
```

### 1.5 文字色

#### 浅色主题
```scss
$text-primary: #1f2d3d;     // 主要文字
$text-secondary: #5a6c7e;   // 次要文字
$text-tertiary: #8e9eae;    // 三级文字
$text-disabled: #b0bfcf;    // 禁用文字
$text-placeholder: #8e9eae; // 占位符
```

#### 深色主题
```scss
$text-primary-dark: #e5e7eb;     // 主要文字
$text-secondary-dark: #9ca3af;   // 次要文字
$text-tertiary-dark: #6b7280;    // 三级文字
$text-disabled-dark: #4b5563;    // 禁用文字
$text-placeholder-dark: #6b7280; // 占位符
```

### 1.6 边框色

```scss
// 浅色主题
$border-light: #e4e7ed;
$border-dark: #d0d7de;

// 深色主题
$border-light-dark: #2d3a4b;
$border-dark-dark: #4b5563;
```

---

## 2. 字体系统

### 2.1 字体家族

```scss
// 显示字体 - 用于大标题
$font-family-display: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif;

// 正文字体 - 用于正文、按钮、链接
$font-family-text: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, sans-serif;

// 等宽字体 - 用于代码
$font-family-mono: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
```

### 2.2 字号层级

```scss
// 标题
$font-size-hero: 32px;      // 大标题 - 用于页面主标题
$font-size-h1: 26px;        // 一级标题
$font-size-h2: 22px;        // 二级标题
$font-size-h3: 18px;        // 三级标题

// 正文
$font-size-body: 14px;      // 正文 - 默认字号
$font-size-body-sm: 13px;   // 小正文

// 辅助
$font-size-button: 14px;    // 按钮
$font-size-link: 13px;      // 链接
$font-size-caption: 12px;   // 注释
$font-size-micro: 11px;     // 微型文本
$font-size-nano: 10px;      // 极小文本
```

### 2.3 字重规范

```scss
$font-weight-light: 300;      // 轻字重 - 用于大标题装饰
$font-weight-regular: 400;    // 常规字重 - 用于正文
$font-weight-medium: 500;     // 中等字重 - 用于强调
$font-weight-semibold: 600;   // 半粗字重 - 用于标题
$font-weight-bold: 700;       // 粗字重 - 用于重要标题
```

**使用场景**:
- 标题: 600 (semibold)
- 正文: 400 (regular)
- 强调: 500 (medium) 或 600 (semibold)
- 大标题装饰: 300 (light)

### 2.4 行高规范

```scss
$line-height-tight: 1.2;      // 紧凑行高 - 用于标题
$line-height-normal: 1.4;     // 标准行高 - 用于正文
$line-height-relaxed: 1.6;    // 宽松行高 - 用于长文本
$line-height-button: 1.5;     // 按钮行高
```

### 2.5 字间距规范

```scss
$letter-spacing-tight: -0.2px;   // 紧凑字间距 - 用于标题
$letter-spacing-normal: 0;        // 标准字间距 - 用于正文
$letter-spacing-wide: 0.5px;      // 宽松字间距 - 用于大写文本
```

---

## 3. 间距系统

### 3.1 间距层级

```scss
// 基础间距 - 1px 级别微调
$spacing-1: 1px;
$spacing-2: 2px;
$spacing-4: 4px;
$spacing-6: 6px;
$spacing-8: 8px;
$spacing-10: 10px;
$spacing-12: 12px;
$spacing-14: 14px;
$spacing-16: 16px;
$spacing-20: 20px;
$spacing-24: 24px;
$spacing-28: 28px;
$spacing-32: 32px;

// 语义化间距 - 向后兼容
$spacing-xs: $spacing-4;   // 4px
$spacing-sm: $spacing-8;   // 8px
$spacing-md: $spacing-12;  // 12px
$spacing-lg: $spacing-16;  // 16px
$spacing-xl: $spacing-24;  // 24px
$spacing-2xl: $spacing-32; // 32px
```

### 3.2 使用场景

| 间距 | 使用场景 |
|------|---------|
| **1-2px** | 微调（边框、分隔线） |
| **4-8px** | 紧凑间距（图标与文字、按钮内边距） |
| **12-16px** | 舒适间距（卡片内边距、元素间距） |
| **20-24px** | 宽松间距（区块间距、段落间距） |
| **28-32px** | 超宽间距（模块间距） |

---

## 4. 圆角系统

### 4.1 圆角层级

```scss
$radius-sm: 4px;          // 小圆角 - 标签、徽章
$radius-md: 8px;          // 中圆角 - 按钮、输入框
$radius-lg: 12px;         // 大圆角 - 卡片、面板
$radius-xl: 16px;         // 超大圆角 - 弹窗、容器
$radius-pill: 999px;      // 药丸形状 - CTA 链接
$radius-circle: 50%;      // 圆形 - 图标按钮
```

### 4.2 使用场景

| 圆角 | 使用场景 |
|------|---------|
| **4px** | 标签、徽章、小按钮 |
| **8px** | 按钮、输入框、下拉菜单 |
| **12px** | 卡片、面板、工具卡片 |
| **16px** | 弹窗、容器、主页面 |
| **999px** | CTA 链接、药丸按钮 |
| **50%** | 图标按钮、圆形头像 |

---

## 5. 阴影系统

### 5.1 阴影层级

```scss
// 轻微阴影
$shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);

// 标准阴影
$shadow-md: 0 2px 8px rgba(0, 0, 0, 0.08);

// 明显阴影
$shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.12);

// 深度阴影
$shadow-xl: 0 8px 24px rgba(0, 0, 0, 0.16);

// 卡片专用阴影
$shadow-card: 0 2px 12px rgba(0, 0, 0, 0.08);

// 悬浮阴影
$shadow-hover: 0 4px 20px rgba(0, 0, 0, 0.12);
```

### 5.2 使用场景

| 阴影 | 使用场景 |
|------|---------|
| **shadow-sm** | 微妙提升（输入框聚焦） |
| **shadow-md** | 标准提升（下拉菜单） |
| **shadow-lg** | 明显提升（悬浮卡片） |
| **shadow-xl** | 深度提升（模态框） |
| **shadow-card** | 卡片默认状态 |
| **shadow-hover** | 卡片悬停状态 |

---

## 6. 组件样式规范

### 6.1 按钮规范

MBOX 有两套按钮系统：**普通按钮** 和 **图标按钮**。

#### 普通按钮

**尺寸规范**:
```scss
// 小按钮
.btn-sm {
  padding: 4px 12px;
  font-size: 12px;
  border-radius: $radius-sm;
}

// 标准按钮
.btn {
  padding: 6px 16px;
  font-size: 14px;
  border-radius: $radius-md;
}

// 大按钮
.btn-lg {
  padding: 8px 20px;
  font-size: 16px;
  border-radius: $radius-md;
}
```

**类型规范**:
```scss
// 主要按钮
.btn-primary {
  background: $accent-color;
  color: #ffffff;
  border: none;
  
  &:hover { background: $accent-hover; }
  &:active { background: $accent-active; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

// 次要按钮
.btn-secondary {
  background: transparent;
  color: $accent-color;
  border: 1px solid $accent-color;
  
  &:hover { background: rgba(59, 130, 246, 0.05); }
}

// 文本按钮
.btn-text {
  background: transparent;
  color: $accent-color;
  border: none;
  
  &:hover { text-decoration: underline; }
}

// 成功按钮
.btn-success {
  background: $success-color;
  color: #ffffff;
  border: none;
}

// 危险按钮
.btn-danger {
  background: $danger-color;
  color: #ffffff;
  border: none;
}
```

#### 图标按钮

```scss
.icon-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: var(--text-secondary);
  font-size: 13px;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: var(--bg-hover);
    color: var(--accent);
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
```

### 6.2 卡片规范

**标准卡片**:
```scss
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: $radius-lg;
  padding: $spacing-16;
  box-shadow: $shadow-card;
  transition: all 0.2s ease;
  
  &:hover {
    box-shadow: $shadow-hover;
    transform: translateY(-2px);
  }
}
```

**工具卡片**:
```scss
.tool-card {
  @extend .card;
  display: flex;
  align-items: center;
  gap: $spacing-16;
  cursor: pointer;
  padding: 18px 20px;
  
  // 不使用装饰条
  &::before {
    display: none;
  }
}
```

### 6.3 状态栏规范

```scss
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-8 $spacing-16;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: $radius-md;
  font-size: $font-size-caption;
  color: var(--text-secondary);
}
```

### 6.4 面板规范

```scss
.panel {
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: $radius-lg;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: $spacing-14 $spacing-17;
  background: var(--bg-code);
  border-bottom: 1px solid var(--border-light);
  font-size: $font-size-caption;
  font-weight: 600;
  color: var(--text-secondary);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

---

## 7. 渐变使用规范

### 7.1 允许使用渐变的场景

1. **Logo 图标**
```scss
.logo-icon {
  background: $gradient-brand;
  border-radius: $radius-xl;
}
```

2. **重要 CTA 按钮**
```scss
.btn-cta {
  background: $gradient-cta;
  color: #ffffff;
  border: none;
}
```

3. **标题文字渐变**（可选）
```scss
.title-main {
  background: $gradient-cta;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
```

### 7.2 禁止使用渐变的场景

- ❌ 卡片背景
- ❌ 装饰条
- ❌ 普通按钮
- ❌ 边框
- ❌ 分隔线

---

## 8. 响应式设计

### 8.1 断点系统

```scss
$breakpoint-mobile: 480px;
$breakpoint-tablet: 834px;
$breakpoint-desktop: 1070px;
$breakpoint-large: 1440px;
```

### 8.2 响应式字号

```scss
// 标题响应式
h1 {
  font-size: $font-size-hero;
  
  @media (max-width: $breakpoint-tablet) {
    font-size: $font-size-h1;
  }
  
  @media (max-width: $breakpoint-mobile) {
    font-size: $font-size-h2;
  }
}
```

---

## 9. 主题切换

### 9.1 CSS 变量

所有颜色、阴影都通过 CSS 变量定义，支持主题切换。

```scss
:root {
  --bg-page: #{$bg-page};
  --bg-card: #{$bg-card};
  --text-primary: #{$text-primary};
  // ...
}

body.dark {
  --bg-page: #{$bg-page-dark};
  --bg-card: #{$bg-card-dark};
  --text-primary: #{$text-primary-dark};
  // ...
}
```

### 9.2 主题切换实现

使用 `themeStore` 管理主题状态，通过添加/移除 `body.dark` 类实现主题切换。

---

## 10. 最佳实践

### 10.1 色彩使用

- ✅ 使用 CSS 变量而非硬编码颜色
- ✅ 保持品牌色渐变的克制使用
- ✅ 确保足够的对比度（WCAG AA 标准）
- ❌ 不要混用主题色和功能色

### 10.2 字体使用

- ✅ 使用语义化的字号变量
- ✅ 标题使用紧凑行高
- ✅ 正文使用标准行高
- ❌ 不要使用过小的字号（< 10px）

### 10.3 间距使用

- ✅ 使用间距变量而非硬编码值
- ✅ 保持间距的一致性
- ❌ 不要使用奇数间距（除 1px 微调外）

### 10.4 圆角使用

- ✅ 为不同元素类型使用标准圆角
- ✅ 保持圆角的一致性
- ❌ 不要混用不同圆角值

### 10.5 阴影使用

- ✅ 使用阴影增强层次感
- ✅ 悬停状态使用更强的阴影
- ❌ 不要过度使用阴影

---

## 11. 示例代码

### 11.1 创建按钮

```html
<!-- 主要按钮 -->
<button class="btn btn-primary">确认</button>

<!-- 次要按钮 -->
<button class="btn btn-secondary">取消</button>

<!-- 图标按钮 -->
<button class="icon-btn">
  <span>🌙</span>
  <span>深色</span>
</button>
```

### 11.2 创建卡片

```html
<div class="card">
  <h3>卡片标题</h3>
  <p>卡片内容</p>
</div>

<div class="tool-card">
  <div class="tool-icon">📦</div>
  <div class="tool-info">
    <div class="tool-name">工具名称</div>
    <div class="tool-desc">工具描述</div>
  </div>
  <div class="arrow">→</div>
</div>
```

### 11.3 创建状态栏

```html
<div class="status-bar">
  <div class="status-left">
    <span class="status-item">状态 1</span>
    <span class="status-item">状态 2</span>
  </div>
  <div class="status-right">
    <span class="status-item">状态 3</span>
  </div>
</div>
```

---

## 12. 维护指南

### 12.1 添加新颜色

1. 在 `variables.scss` 中定义颜色变量
2. 在 `:root` 和 `body.dark` 中添加对应的 CSS 变量
3. 更新本文档

### 12.2 添加新字号

1. 在 `variables.scss` 中定义字号变量
2. 更新本文档的字号层级表
3. 在实际使用中验证效果

### 12.3 添加新组件

1. 遵循现有的命名规范
2. 使用定义好的变量
3. 更新本文档的组件规范

---

## 13. 版本历史

| 版本 | 日期 | 变更内容 |
|------|------|---------|
| 1.0.0 | 2026-04-10 | 初始版本，建立设计系统基础 |

---

## 14. 参考资料

- [DESIGN_APPLE.md](./DESIGN_APPLE.md) - Apple 设计规范参考
- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/) - 无障碍指南
- [8pt 网格系统](https://spec.fm/specifics/8-pt-grid) - 间距系统参考
