# Git 提交规范

本文档定义了 mbox 项目的 Git 提交规范。

## 提交信息格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

## Type 类型

| Type | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | 修复 bug |
| `docs` | 文档更新 |
| `style` | 代码格式调整（不影响代码运行的变动） |
| `refactor` | 重构代码（既不是新增功能，也不是修改 bug） |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建/工具相关 |

## Scope 范围

可选的范围，表示提交影响的范围：

- `components` - 组件相关
- `tools` - 工具相关
- `styles` - 样式相关
- `docs` - 文档相关
- `config` - 配置相关

## 示例

### 新功能

```
feat(tools): 添加 JSON 格式化工具

实现了 JSON 格式化功能，支持语法高亮和错误检测。

Closes #123
```

### 修复 bug

```
fix(components): 修复 Toast 组件显示问题

修复了 Toast 组件在深色主题下文字颜色不正确的问题。
```

### 文档更新

```
docs(readme): 更新安装说明

添加了 Node.js 版本要求说明。
```

### 重构

```
refactor(styles): 重构全局样式变量

将颜色变量统一迁移到 DESIGN_SYSTEM.md 规范。
```

## 最佳实践

### 1. 保持提交原子性

每个提交应该只做一件事：

```bash
# ✅ 正确：分开提交
git commit -m "feat(tools): 添加 JSON 格式化工具"
git commit -m "docs(tools): 添加 JSON 格式化工具文档"

# ❌ 错误：混合提交
git commit -m "feat: 添加 JSON 格式化工具和文档"
```

### 2. 使用祈使句

```bash
# ✅ 正确
git commit -m "feat: 添加用户登录功能"

# ❌ 错误
git commit -m "feat: 添加了用户登录功能"
git commit -m "feat: 添加用户登录功能中"
```

### 3. 首字母小写

```bash
# ✅ 正确
git commit -m "feat: 添加用户登录功能"

# ❌ 错误
git commit -m "feat: 添加用户登录功能"
```

### 4. 不以句号结尾

```bash
# ✅ 正确
git commit -m "feat: 添加用户登录功能"

# ❌ 错误
git commit -m "feat: 添加用户登录功能。"
```

## 相关资源

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Angular 提交规范](https://github.com/angular/angular/blob/master/CONTRIBUTING.md#commit)
