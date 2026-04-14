# JSDoc ESLint 规范

本文档介绍 mbox 项目中 `eslint-plugin-jsdoc` 插件的配置和使用方法。

---

## 一、插件介绍

### 1.1 什么是 eslint-plugin-jsdoc

`eslint-plugin-jsdoc` 是一个 ESLint 插件，用于检查 JSDoc 注释的规范性和完整性。它可以：

- 强制要求函数、方法、类有 JSDoc 注释
- 检查 `@param`、`@returns` 等标签的完整性
- 验证类型注解的正确性
- 统一 JSDoc 标签名称

### 1.2 安装

```bash
npm install -D eslint-plugin-jsdoc
```

---

## 二、已配置规则

项目在 `eslint.config.mjs` 中配置了以下 JSDoc 相关规则：

| 规则 | 级别 | 说明 |
|------|------|------|
| `jsdoc/require-jsdoc` | warn | 要求函数声明、方法定义、类声明有 JSDoc 注释 |
| `jsdoc/require-param` | warn | 要求为每个参数添加 `@param` 注释 |
| `jsdoc/require-param-type` | warn | 要求 `@param` 注释包含类型信息 |
| `jsdoc/require-returns` | warn | 要求有返回值的函数添加 `@returns` 注释 |
| `jsdoc/require-returns-type` | warn | 要求 `@returns` 注释包含类型信息 |
| `jsdoc/check-tag-names` | warn | 检查 JSDoc 标签名称是否正确 |
| `jsdoc/check-types` | warn | 检查类型表达式是否有效 |

### 2.1 require-jsdoc 配置详情

```javascript
'jsdoc/require-jsdoc': ['warn', {
    require: {
        FunctionDeclaration: true,      // 函数声明必须有 JSDoc
        MethodDefinition: true,         // 方法定义必须有 JSDoc
        ClassDeclaration: true,         // 类声明必须有 JSDoc
        ArrowFunctionExpression: false, // 箭头函数不强制要求
    }
}]
```

---

## 三、使用方法

### 3.1 运行检查

```bash
# 运行完整 ESLint 检查（包含 JSDoc 规则）
npm run lint

# 自动修复可修复的问题
npm run lint:fix
```

### 3.2 正确的 JSDoc 注释示例

```typescript
/**
 * 格式化代码字符串
 *
 * @param code - 待格式化的代码
 * @param language - 语言标识符
 * @returns 格式化结果对象
 */
const formatCode = (code: string, language: string): FormatResult => {
  // ...
};

/**
 * 用户服务类
 */
class UserService {
  /**
   * 获取用户信息
   *
   * @param userId - 用户 ID
   * @returns 用户信息对象
   */
  getUser(userId: string): User {
    // ...
  }
}
```

### 3.3 箭头函数注释

箭头函数不强制要求 JSDoc，但建议为导出的箭头函数添加注释：

```typescript
// 导出的箭头函数建议添加 JSDoc
/**
 * 格式化 JSON 字符串
 *
 * @param json - JSON 字符串
 * @returns 格式化后的字符串
 */
export const formatJson = (json: string): string => {
  return JSON.stringify(JSON.parse(json), null, 2);
};

// 内部使用的箭头函数可以不加 JSDoc
const helper = (value: string) => value.trim();
```

---

## 四、常见问题与解决

### 4.1 缺少 JSDoc 注释

**错误信息：**
```
Missing JSDoc comment
```

**解决方法：**
为函数、方法或类添加 JSDoc 注释：

```typescript
// ❌ 错误
const formatCode = (code: string) => { };

// ✅ 正确
/**
 * 格式化代码
 *
 * @param code - 待格式化的代码
 * @returns 格式化结果
 */
const formatCode = (code: string): FormatResult => { };
```

### 4.2 缺少参数注释

**错误信息：**
```
Missing JSDoc for parameter 'paramName'
```

**解决方法：**
为每个参数添加 `@param` 注释：

```typescript
// ❌ 错误
/**
 * 格式化代码
 */
const formatCode = (code: string, language: string) => { };

// ✅ 正确
/**
 * 格式化代码
 *
 * @param code - 待格式化的代码
 * @param language - 语言标识符
 */
const formatCode = (code: string, language: string) => { };
```

### 4.3 缺少参数类型

**错误信息：**
```
Missing JSDoc parameter type for 'paramName'
```

**解决方法：**
在 `@param` 后添加类型：

```typescript
// ❌ 错误
/**
 * @param code - 待格式化的代码
 */
const formatCode = (code: string) => { };

// ✅ 正确
/**
 * @param code - 待格式化的代码
 */
const formatCode = (code: string) => { };
```

### 4.4 缺少返回值注释

**错误信息：**
```
Missing JSDoc return declaration
```

**解决方法：**
为有返回值的函数添加 `@returns` 注释：

```typescript
// ❌ 错误
/**
 * 格式化代码
 *
 * @param code - 待格式化的代码
 */
const formatCode = (code: string): string => { };

// ✅ 正确
/**
 * 格式化代码
 *
 * @param code - 待格式化的代码
 * @returns 格式化后的代码
 */
const formatCode = (code: string): string => { };
```

### 4.5 无返回值的函数

对于没有返回值的函数，不需要 `@returns` 注释：

```typescript
/**
 * 打印日志
 *
 * @param message - 日志消息
 */
const log = (message: string): void => {
  console.log(message);
};
```

---

## 五、忽略检查

### 5.1 忽略单行

```typescript
// eslint-disable-next-line jsdoc/require-jsdoc
const internalHelper = (value: string) => { };
```

### 5.2 忽略整个文件

在文件顶部添加：

```typescript
/* eslint-disable jsdoc/require-jsdoc */
```

---

## 六、与 TypeScript 配合

项目使用 TypeScript，JSDoc 注释可以与 TypeScript 类型系统配合使用：

```typescript
/**
 * 用户信息接口
 */
interface User {
  /** 用户 ID */
  id: string;
  /** 用户名 */
  name: string;
}

/**
 * 获取用户信息
 *
 * @param userId - 用户 ID
 * @returns 用户信息对象
 */
const getUser = async (userId: string): Promise<User> => {
  // ...
};
```

---

## 七、相关资源

- [eslint-plugin-jsdoc 官方文档](https://github.com/gajus/eslint-plugin-jsdoc)
- [JSDoc 官方文档](https://jsdoc.app/)
- [代码注释规范](代码注释规范.md)
- [TypeScript使用规范](TypeScript使用规范.md)
