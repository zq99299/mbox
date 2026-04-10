# MBOX 设计规范检查清单

本文档用于检查 MBOX 项目是否符合设计规范。请在代码审查和开发过程中使用此清单。

---

## 1. 色彩系统检查

### 1.1 品牌色使用

- [ ] Logo 图标使用品牌渐变 (`$gradient-brand`)
- [ ] 重要 CTA 按钮使用品牌渐变 (`$gradient-cta`)
- [ ] 渐变仅用于品牌元素和重要 CTA
- [ ] 渐变方向统一使用 `135deg`
- [ ] 渐变颜色节点不超过 3 个

**检查方法**:
```bash
# 搜索渐变使用
grep -r "linear-gradient" src/
```

### 1.2 交互色使用

- [ ] 主要按钮使用 `$accent-color`
- [ ] 链接使用 `$accent-color`
- [ ] 焦点状态使用 `$accent-color`
- [ ] 悬停状态使用 `$accent-hover`
- [ ] 激活状态使用 `$accent-active`

**检查方法**:
```bash
# 搜索交互色使用
grep -r "accent" src/
```

### 1.3 功能色使用

- [ ] 成功状态使用 `$success-color`
- [ ] 危险操作使用 `$danger-color`
- [ ] 警告提示使用 `$warning-color`
- [ ] 信息提示使用 `$info-color`
- [ ] 功能色不用于其他场景

**检查方法**:
```bash
# 搜索功能色使用
grep -r "success\|danger\|warning\|info" src/
```

### 1.4 CSS 变量使用

- [ ] 所有颜色通过 CSS 变量定义
- [ ] 浅色主题变量完整
- [ ] 深色主题变量完整
- [ ] 不使用硬编码颜色值

**检查方法**:
```bash
# 搜索硬编码颜色（排除变量定义）
grep -r "#[0-9a-fA-F]\{6\}" src/ --exclude-dir=styles
```

---

## 2. 字体系统检查

### 2.1 字体家族

- [ ] 标题使用 `$font-family-display`
- [ ] 正文使用 `$font-family-text`
- [ ] 代码使用 `$font-family-mono`

**检查方法**:
```bash
# 搜索字体家族使用
grep -r "font-family" src/
```

### 2.2 字号层级

- [ ] 大标题使用 `$font-size-hero` (32px)
- [ ] 一级标题使用 `$font-size-h1` (26px)
- [ ] 二级标题使用 `$font-size-h2` (22px)
- [ ] 三级标题使用 `$font-size-h3` (18px)
- [ ] 正文使用 `$font-size-body` (14px)
- [ ] 按钮使用 `$font-size-button` (14px)
- [ ] 链接使用 `$font-size-link` (13px)
- [ ] 注释使用 `$font-size-caption` (12px)
- [ ] 不使用非标准字号

**检查方法**:
```bash
# 搜索硬编码字号
grep -r "font-size: [0-9]" src/ --exclude-dir=styles
```

### 2.3 字重规范

- [ ] 标题使用 600 (semibold)
- [ ] 正文使用 400 (regular)
- [ ] 强调使用 500 (medium) 或 600 (semibold)
- [ ] 不使用 800 或 900 字重

**检查方法**:
```bash
# 搜索字重使用
grep -r "font-weight" src/
```

### 2.4 行高规范

- [ ] 标题使用 `$line-height-tight` (1.2)
- [ ] 正文使用 `$line-height-normal` (1.4)
- [ ] 长文本使用 `$line-height-relaxed` (1.6)
- [ ] 按钮使用 `$line-height-button` (1.5)

**检查方法**:
```bash
# 搜索行高使用
grep -r "line-height" src/
```

### 2.5 字间距规范

- [ ] 标题使用 `$letter-spacing-tight` (-0.2px)
- [ ] 正文使用 `$letter-spacing-normal` (0)
- [ ] 大写文本使用 `$letter-spacing-wide` (0.5px)

**检查方法**:
```bash
# 搜索字间距使用
grep -r "letter-spacing" src/
```

---

## 3. 间距系统检查

### 3.1 间距变量使用

- [ ] 使用间距变量而非硬编码值
- [ ] 微调使用 1-2px
- [ ] 紧凑间距使用 4-8px
- [ ] 舒适间距使用 12-16px
- [ ] 宽松间距使用 20-24px
- [ ] 超宽间距使用 28-32px

**检查方法**:
```bash
# 搜索硬编码间距（排除变量定义）
grep -rE "(padding|margin|gap):\s*[0-9]+px" src/ --exclude-dir=styles
```

### 3.2 间距一致性

- [ ] 相同类型的元素使用相同间距
- [ ] 卡片内边距统一使用 `$spacing-16`
- [ ] 按钮内边距统一使用 `6px 16px`
- [ ] 元素间距统一使用 `$spacing-12` 或 `$spacing-16`

**检查方法**:
```bash
# 检查卡片内边距
grep -r "\.card\s*{" -A 10 src/

# 检查按钮内边距
grep -r "\.btn\s*{" -A 10 src/
```

---

## 4. 圆角系统检查

### 4.1 圆角变量使用

- [ ] 标签、徽章使用 `$radius-sm` (4px)
- [ ] 按钮、输入框使用 `$radius-md` (8px)
- [ ] 卡片、面板使用 `$radius-lg` (12px)
- [ ] 弹窗、容器使用 `$radius-xl` (16px)
- [ ] CTA 链接使用 `$radius-pill` (999px)
- [ ] 图标按钮使用 `$radius-circle` (50%)

**检查方法**:
```bash
# 搜索硬编码圆角
grep -rE "border-radius:\s*[0-9]+px" src/ --exclude-dir=styles
```

### 4.2 圆角一致性

- [ ] 相同类型的元素使用相同圆角
- [ ] 卡片统一使用 `$radius-lg` (12px)
- [ ] 按钮统一使用 `$radius-md` (8px)
- [ ] 不混用不同圆角值

**检查方法**:
```bash
# 检查卡片圆角
grep -r "\.card\s*{" -A 10 src/

# 检查按钮圆角
grep -r "\.btn\s*{" -A 10 src/
```

---

## 5. 阴影系统检查

### 5.1 阴影变量使用

- [ ] 微妙提升使用 `$shadow-sm`
- [ ] 标准提升使用 `$shadow-md`
- [ ] 明显提升使用 `$shadow-lg`
- [ ] 深度提升使用 `$shadow-xl`
- [ ] 卡片默认使用 `$shadow-card`
- [ ] 卡片悬停使用 `$shadow-hover`

**检查方法**:
```bash
# 搜索硬编码阴影
grep -rE "box-shadow:" src/ --exclude-dir=styles
```

### 5.2 阴影一致性

- [ ] 卡片默认状态使用 `$shadow-card`
- [ ] 卡片悬停状态使用 `$shadow-hover`
- [ ] 阴影平滑过渡

**检查方法**:
```bash
# 检查卡片阴影
grep -r "\.card\s*{" -A 10 src/
```

---

## 6. 组件样式检查

### 6.1 按钮样式

- [ ] 普通按钮使用 `.btn` 类
- [ ] 图标按钮使用 `.icon-btn` 类
- [ ] 主要按钮使用 `.btn-primary`
- [ ] 次要按钮使用 `.btn-secondary`
- [ ] 按钮有明确的悬停、激活、禁用状态
- [ ] 按钮样式不分散在多个文件

**检查方法**:
```bash
# 搜索按钮样式定义
grep -r "\.btn" src/
```

### 6.2 卡片样式

- [ ] 卡片使用 `.card` 类
- [ ] 工具卡片使用 `.tool-card` 类
- [ ] 卡片不使用装饰条（`::before`）
- [ ] 卡片样式统一

**检查方法**:
```bash
# 搜索卡片样式定义
grep -r "\.card\|\.tool-card" src/
```

### 6.3 状态栏样式

- [ ] 状态栏使用 `.status-bar` 类
- [ ] 状态栏样式简洁
- [ ] 状态栏不使用过多装饰

**检查方法**:
```bash
# 搜索状态栏样式定义
grep -r "\.status-bar" src/
```

### 6.4 面板样式

- [ ] 面板使用 `.panel` 类
- [ ] 面板头部使用 `.panel-header` 类
- [ ] 面板样式统一

**检查方法**:
```bash
# 搜索面板样式定义
grep -r "\.panel" src/
```

---

## 7. 渐变使用检查

### 7.1 允许使用渐变的场景

- [ ] Logo 图标使用渐变
- [ ] 重要 CTA 按钮使用渐变
- [ ] 标题文字渐变（可选）

**检查方法**:
```bash
# 搜索渐变使用
grep -r "linear-gradient" src/
```

### 7.2 禁止使用渐变的场景

- [ ] 卡片背景不使用渐变
- [ ] 装饰条不使用渐变
- [ ] 普通按钮不使用渐变
- [ ] 边框不使用渐变
- [ ] 分隔线不使用渐变

**检查方法**:
```bash
# 检查卡片背景
grep -r "\.card\s*{" -A 10 src/ | grep "linear-gradient"

# 检查装饰条
grep -r "::before" src/ | grep "linear-gradient"
```

---

## 8. 响应式设计检查

### 8.1 断点使用

- [ ] 使用标准断点变量
- [ ] 移动端断点: `$breakpoint-mobile` (480px)
- [ ] 平板断点: `$breakpoint-tablet` (834px)
- [ ] 桌面断点: `$breakpoint-desktop` (1070px)
- [ ] 大屏断点: `$breakpoint-large` (1440px)

**检查方法**:
```bash
# 搜索硬编码断点
grep -rE "@media.*max-width:\s*[0-9]+px" src/ --exclude-dir=styles
```

### 8.2 响应式字号

- [ ] 标题字号响应式调整
- [ ] 正文字号响应式调整
- [ ] 字号调整平滑

**检查方法**:
```bash
# 检查响应式字号
grep -r "font-size" src/ | grep "@media"
```

---

## 9. 主题切换检查

### 9.1 CSS 变量完整性

- [ ] 所有颜色通过 CSS 变量定义
- [ ] 浅色主题变量完整
- [ ] 深色主题变量完整
- [ ] 变量命名一致

**检查方法**:
```bash
# 检查 CSS 变量定义
grep -r ":root" src/styles/
grep -r "body.dark" src/styles/
```

### 9.2 主题切换功能

- [ ] 主题切换按钮正常工作
- [ ] 主题状态正确保存
- [ ] 主题切换平滑过渡

**检查方法**:
- 手动测试主题切换
- 检查 localStorage 中的主题状态

---

## 10. 无障碍检查

### 10.1 对比度

- [ ] 文字与背景对比度 ≥ 4.5:1 (WCAG AA)
- [ ] 大文字对比度 ≥ 3:1
- [ ] 使用对比度检查工具验证

**检查方法**:
- 使用 Chrome DevTools 的对比度检查功能
- 使用在线对比度检查工具

### 10.2 焦点状态

- [ ] 所有交互元素有焦点状态
- [ ] 焦点状态清晰可见
- [ ] 焦点状态使用 `$accent-color`

**检查方法**:
- 使用 Tab 键导航
- 检查 `:focus` 样式

### 10.3 语义化

- [ ] 使用语义化 HTML 标签
- [ ] 按钮使用 `<button>` 而非 `<div>`
- [ ] 链接使用 `<a>` 而非 `<span>`

**检查方法**:
```bash
# 检查语义化标签使用
grep -r "<div.*onclick" src/
```

---

## 11. 性能检查

### 11.1 样式文件大小

- [ ] 样式文件大小合理
- [ ] 无冗余样式
- [ ] 无重复样式

**检查方法**:
```bash
# 检查样式文件大小
du -h src/styles/*.scss
```

### 11.2 动画性能

- [ ] 动画使用 `transform` 和 `opacity`
- [ ] 避免动画 `width`、`height`、`margin`、`padding`
- [ ] 动画时长合理（0.2s - 0.3s）

**检查方法**:
```bash
# 检查动画使用
grep -r "transition" src/
```

---

## 12. 代码规范检查

### 12.1 注释规范

- [ ] 样式文件有清晰的注释
- [ ] 复杂样式有解释说明
- [ ] 注释使用中文

**检查方法**:
```bash
# 检查注释
grep -r "//" src/styles/
```

### 12.2 命名规范

- [ ] 类名使用小写字母和连字符
- [ ] 类名语义化
- [ ] 避免使用 ID 选择器

**检查方法**:
```bash
# 检查命名规范
grep -rE "#[a-zA-Z]" src/ --exclude-dir=styles
```

### 12.3 代码格式

- [ ] 使用 2 空格缩进
- [ ] 每个属性占一行
- [ ] 大括号前有空格

**检查方法**:
- 使用 Prettier 格式化
- 使用 Stylelint 检查

---

## 13. 检查报告模板

### 检查日期: YYYY-MM-DD
### 检查人: XXX
### 检查范围: XXX

#### 发现的问题

| 序号 | 文件 | 问题 | 严重程度 | 状态 |
|------|------|------|---------|------|
| 1 | PopupApp.vue | 卡片使用装饰条渐变 | 中 | 待修复 |
| 2 | JsonFormatApp.scss | 硬编码字号 | 低 | 待修复 |

#### 修复建议

1. **PopupApp.vue**: 移除卡片装饰条，使用阴影增强层次感
2. **JsonFormatApp.scss**: 使用字号变量替代硬编码值

#### 总结

本次检查发现 X 个问题，其中高优先级 X 个，中优先级 X 个，低优先级 X 个。建议在 X 天内修复所有问题。

---

## 14. 自动化检查脚本

### 14.1 检查硬编码颜色

```bash
#!/bin/bash
echo "检查硬编码颜色..."
grep -rE "#[0-9a-fA-F]{6}" src/ --exclude-dir=styles --exclude="*.md"
```

### 14.2 检查硬编码字号

```bash
#!/bin/bash
echo "检查硬编码字号..."
grep -rE "font-size:\s*[0-9]+px" src/ --exclude-dir=styles --exclude="*.md"
```

### 14.3 检查硬编码间距

```bash
#!/bin/bash
echo "检查硬编码间距..."
grep -rE "(padding|margin|gap):\s*[0-9]+px" src/ --exclude-dir=styles --exclude="*.md"
```

### 14.4 检查渐变使用

```bash
#!/bin/bash
echo "检查渐变使用..."
grep -r "linear-gradient" src/ --exclude="*.md"
```

---

## 15. 使用指南

### 15.1 开发阶段

在开发新功能或修改现有功能时，使用本清单进行自检：

1. 选择相关的检查项
2. 使用提供的检查方法
3. 记录发现的问题
4. 修复问题
5. 再次检查确认

### 15.2 代码审查阶段

在代码审查时，使用本清单进行审查：

1. 检查所有相关项
2. 记录发现的问题
3. 提供修复建议
4. 跟踪修复状态

### 15.3 发布前检查

在发布前，进行全面检查：

1. 执行所有检查项
2. 生成检查报告
3. 修复所有问题
4. 再次检查确认

---

## 16. 更新日志

| 版本 | 日期 | 变更内容 |
|------|------|---------|
| 1.0.0 | 2026-04-10 | 初始版本 |
