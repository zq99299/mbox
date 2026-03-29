# Chrome Storage 适配器

## 📖 概述

Chrome Storage 适配器是为 Pinia 持久化插件设计的自定义存储适配器，解决了 `chrome.storage` API 的异步特性与 Pinia 持久化插件的同步要求之间的兼容性问题。

## 🎯 设计原理

### 问题背景

**Pinia 持久化插件的要求**：
- 存储适配器的 `getItem`、`setItem`、`removeItem` 方法必须是同步的
- 这是因为 Pinia 的状态订阅（`$subscribe`）是同步的

**Chrome Storage API 的限制**：
- `chrome.storage.get()` 是异步的（返回 Promise 或使用回调）
- `chrome.storage.set()` 是异步的（返回 Promise 或使用回调）
- 无法直接满足 Pinia 持久化插件的同步要求

### 解决方案

采用**内存缓存 + 异步持久化**的双层架构：

```
┌─────────────────────────────────────────────────────────┐
│                    Pinia Store                         │
└────────────────────┬────────────────────────────────────┘
                     │ 同步读写
                     ▼
┌─────────────────────────────────────────────────────────┐
│              内存缓存（Memory Cache）                    │
│         JavaScript 对象，提供同步存储接口                │
└────────────────────┬────────────────────────────────────┘
                     │ 异步持久化
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Chrome Storage API                        │
│   chrome.storage.local / sync / session（异步）        │
└─────────────────────────────────────────────────────────┘
```

### 工作流程

#### 1. 读取流程（同步）

```
Pinia Store → getItem(key) → 内存缓存 → 返回数据
```

- 从内存缓存中同步读取数据
- 立即返回结果，无需等待异步操作
- 满足 Pinia 持久化插件的同步要求

#### 2. 写入流程（同步 + 异步）

```
Pinia Store → setItem(key, value)
    ↓
同步写入内存缓存（立即返回）
    ↓
异步持久化到 chrome.storage（后台执行）
```

- 同步写入内存缓存，立即返回
- 异步持久化到 chrome.storage，不阻塞主线程
- 即使持久化失败，内存缓存中的数据仍然可用

#### 3. 初始化流程（异步）

```
应用启动 → initStorageCache(area)
    ↓
从 chrome.storage 读取所有数据
    ↓
加载到内存缓存
    ↓
Pinia Store 可以正常使用
```

- 应用启动时从 chrome.storage 加载数据到内存缓存
- 确保 Pinia Store 的持久化插件能够正常工作
- 只需要执行一次

## 🚀 使用方法

### 基本用法

```typescript
import { createChromeStorageAdapter } from '@/stores/adapters/chromeStorageAdapter';

// 创建 local 存储适配器
const localAdapter = createChromeStorageAdapter('local');

// 在 Pinia Store 中使用
export const useMyStore = defineStore('my', {
  state: () => ({
    data: 'value'
  }),
  persist: {
    key: 'my-store',
    storage: localAdapter
  }
});
```

### 存储区域选择

#### chrome.storage.local

**用途**：本地持久化数据，不需要跨设备同步

```typescript
const localAdapter = createChromeStorageAdapter('local');

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    fontSize: 14,
    showLineNumbers: true
  }),
  persist: {
    key: 'settings',
    storage: localAdapter
  }
});
```

**适用场景**：
- 工具设置（JSON 格式化设置、代码对比设置）
- 用户偏好（字体大小、显示选项）
- 缓存数据（最近使用的文件、历史记录）

**特点**：
- 存储容量大（约 5MB）
- 仅在本地存储，不跨设备同步
- 读写速度快

#### chrome.storage.sync

**用途**：需要跨设备同步的用户偏好

```typescript
const syncAdapter = createChromeStorageAdapter('sync');

export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: 'light' as 'light' | 'dark'
  }),
  persist: {
    key: 'theme',
    storage: syncAdapter
  }
});
```

**适用场景**：
- 主题设置（亮色/深色主题）
- 用户偏好（语言、时区）
- 小型配置（开关状态、选项）

**特点**：
- 自动跨设备同步（需要用户登录 Chrome）
- 存储容量小（约 100KB）
- 读写速度较慢

#### chrome.storage.session

**用途**：会话级临时数据，浏览器关闭后清除

```typescript
const sessionAdapter = createChromeStorageAdapter('session');

export const useSessionStore = defineStore('session', {
  state: () => ({
    currentTab: 'input',
    draftData: ''
  }),
  persist: {
    key: 'session',
    storage: sessionAdapter
  }
});
```

**适用场景**：
- 临时状态（当前标签页、编辑草稿）
- 会话数据（临时缓存、中间状态）
- 不需要持久化的数据

**特点**：
- 浏览器关闭后自动清除
- 存储容量约 1MB
- 仅在当前会话中可用

### 初始化存储缓存

在应用启动时初始化存储缓存：

```typescript
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';
import { initAllStorageCaches } from '@/stores/adapters/chromeStorageAdapter';

// 创建 Pinia 实例
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

// 初始化所有存储缓存
await initAllStorageCaches(['local', 'sync', 'session']);

// 挂载到 Vue 应用
app.use(pinia);
```

### 单独初始化存储区域

如果只需要初始化特定的存储区域：

```typescript
import { initStorageCache } from '@/stores/adapters/chromeStorageAdapter';

// 只初始化 local 存储
await initStorageCache('local');

// 只初始化 sync 存储
await initStorageCache('sync');
```

## 📚 API 文档

### createChromeStorageAdapter

创建 Chrome Storage 适配器

**类型签名**：
```typescript
function createChromeStorageAdapter(area: 'local' | 'sync' | 'session'): StorageAdapter
```

**参数**：
- `area`: Chrome 存储区域（`'local'` | `'sync'` | `'session'`）

**返回值**：
- `StorageAdapter`: 符合 pinia-plugin-persistedstate 要求的存储适配器

**示例**：
```typescript
const adapter = createChromeStorageAdapter('local');
```

### initStorageCache

初始化指定存储区域的缓存

**类型签名**：
```typescript
function initStorageCache(area: 'local' | 'sync' | 'session'): Promise<void>
```

**参数**：
- `area`: Chrome 存储区域（`'local'` | `'sync'` | `'session'`）

**返回值**：
- `Promise<void>`

**示例**：
```typescript
await initStorageCache('local');
```

### initAllStorageCaches

批量初始化所有存储区域

**类型签名**：
```typescript
function initAllStorageCaches(areas?: ('local' | 'sync' | 'session')[]): Promise<void>
```

**参数**：
- `areas`: 要初始化的存储区域数组，默认为 `['local', 'sync', 'session']`

**返回值**：
- `Promise<void>`

**示例**：
```typescript
// 初始化所有存储区域
await initAllStorageCaches();

// 只初始化 local 和 sync
await initAllStorageCaches(['local', 'sync']);
```

### getStorageCache

获取存储缓存数据（用于调试和测试）

**类型签名**：
```typescript
function getStorageCache(area: 'local' | 'sync' | 'session'): Record<string, any>
```

**参数**：
- `area`: Chrome 存储区域（`'local'` | `'sync'` | `'session'`）

**返回值**：
- `Record<string, any>`: 存储缓存的副本

**示例**：
```typescript
const cache = getStorageCache('local');
console.log('Local storage cache:', cache);
```

### clearStorageCache

清空存储缓存（用于调试和测试）

**类型签名**：
```typescript
function clearStorageCache(area: 'local' | 'sync' | 'session'): void
```

**参数**：
- `area`: Chrome 存储区域（`'local'` | `'sync'` | `'session'`）

**返回值**：
- `void`

**示例**：
```typescript
clearStorageCache('local');
```

### createStorageSync

创建存储同步监听器，实现跨页面数据同步

**类型签名**：
```typescript
function createStorageSync(config: StorageSyncConfig): (() => void)
```

**参数**：
- `config`: 同步配置对象
  - `key`: 存储键名
  - `area`: 存储区域（`'local'` | `'sync'` | `'session'`）
  - `onSync`: 同步回调函数 `(newValue: any, oldValue: any) => void`

**返回值**：
- `() => void`: 取消监听的函数

**示例**：
```typescript
// 在 themeStore 中使用
const unsubscribe = createStorageSync({
  key: 'theme',
  area: 'sync',
  onSync: (newValue, oldValue) => {
    const newTheme = typeof newValue === 'string' ? newValue : newValue?.theme;
    theme.value = newTheme;
  }
});

// 在组件卸载时取消监听
onUnmounted(() => {
  unsubscribe();
});
```

**用途**：
- 监听 chrome.storage.onChanged 事件
- 实现跨页面数据同步
- 当其他页面修改存储时，当前页面自动更新

**特点**：
- 自动管理监听器的添加和移除
- 提供统一的配置接口
- 返回取消监听的函数，便于清理

## 🔧 类型定义

### ChromeStorageArea

Chrome 存储区域类型

```typescript
type ChromeStorageArea = 'local' | 'sync' | 'session';
```

### StorageAdapter

存储适配器接口

```typescript
interface StorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}
```

### StorageSyncConfig

存储同步配置接口

```typescript
interface StorageSyncConfig {
  key: string;
  area: ChromeStorageArea;
  onSync?: (newValue: any, oldValue: any) => void;
}
```

**字段说明**：
- `key`: 存储键名
- `area`: 存储区域（`'local'` | `'sync'` | `'session'`）
- `onSync`: 同步回调函数（可选）
  - `newValue`: 新值
  - `oldValue`: 旧值

## ⚠️ 注意事项

### 1. 初始化时机

**必须在 Pinia Store 使用之前初始化存储缓存**：

```typescript
// ✅ 正确：先初始化，再使用
await initAllStorageCaches();
const store = useMyStore();

// ❌ 错误：先使用，后初始化
const store = useMyStore();
await initAllStorageCaches();
```

### 2. 异步持久化

写入操作是异步的，但不会阻塞主线程：

```typescript
store.data = 'new value';
// 立即返回，数据已写入内存缓存
// 异步持久化到 chrome.storage 在后台执行
```

### 3. 数据一致性

内存缓存和 chrome.storage 之间可能存在短暂的不一致：

```typescript
store.data = 'new value';
// 此时内存缓存已更新，但 chrome.storage 可能还未更新
// 这通常不会造成问题，因为 Pinia Store 使用的是内存缓存
```

### 4. 跨页面同步

使用 `createStorageSync` 实现跨页面数据同步：

```typescript
import { createStorageSync } from '@/stores/adapters/chromeStorageAdapter';

// 创建同步监听器
const unsubscribe = createStorageSync({
  key: 'theme',
  area: 'sync',
  onSync: (newValue, oldValue) => {
    // 当其他页面修改存储时，当前页面自动更新
    console.log('Storage changed:', { newValue, oldValue });
    // 更新本地状态
    theme.value = newValue;
  }
});

// 在组件卸载时取消监听
onUnmounted(() => {
  unsubscribe();
});
```

**工作原理**：
- 监听 chrome.storage.onChanged 事件
- 当其他页面修改存储时，触发 onSync 回调
- 当前页面自动更新状态，保持同步

**注意事项**：
- 只需要在初始化时调用一次
- 返回的取消函数应该在组件卸载时调用
- 避免重复添加监听器（使用标志位或单例模式）

### 4. 错误处理

适配器内置了错误处理，会在控制台输出错误信息：

```typescript
// 如果持久化失败，会在控制台输出错误
// 但内存缓存中的数据仍然可用
```

### 5. 存储容量

不同存储区域的容量限制：

- `chrome.storage.local`: 约 5MB
- `chrome.storage.sync`: 约 100KB
- `chrome.storage.session`: 约 1MB

## 🎨 最佳实践

### 1. 存储区域选择

根据数据特性选择合适的存储区域：

| 数据类型 | 推荐存储区域 | 原因 |
|---------|-------------|------|
| 主题设置 | `sync` | 需要跨设备同步 |
| 工具设置 | `local` | 不需要同步，容量大 |
| 临时数据 | `session` | 浏览器关闭后清除 |
| 用户偏好 | `sync` | 需要跨设备同步 |
| 缓存数据 | `local` | 不需要同步，容量大 |

### 2. Store 设计

每个 Store 只负责一个功能模块：

```typescript
// ✅ 好的实践：单一职责
export const useThemeStore = defineStore('theme', { /* ... */ });
export const useSettingsStore = defineStore('settings', { /* ... */ });

// ❌ 不好的实践：混合职责
export const useAppStore = defineStore('app', {
  state: () => ({
    theme: 'light',
    settings: {},
    sessionData: {}
  })
});
```

### 3. 持久化配置

为每个 Store 配置合适的持久化策略：

```typescript
export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: 'light' as 'light' | 'dark'
  }),
  persist: {
    key: 'theme', // 唯一的键名
    storage: createChromeStorageAdapter('sync'), // 使用 sync 存储
    pick: ['theme'] // 只持久化 theme 字段
  }
});
```

### 4. 跨页面同步

为需要跨页面同步的 Store 添加同步监听器：

```typescript
import { createStorageSync } from '@/stores/adapters/chromeStorageAdapter';

export const useThemeStore = defineStore('theme', () => {
  const theme = ref('light');
  const isListenerInitialized = ref(false);

  const initializeListeners = () => {
    if (isListenerInitialized.value) return;
    
    // 创建同步监听器
    const unsubscribe = createStorageSync({
      key: 'theme',
      area: 'sync',
      onSync: (newValue, oldValue) => {
        const newTheme = typeof newValue === 'string' ? newValue : newValue?.theme;
        if (newTheme === 'light' || newTheme === 'dark') {
          theme.value = newTheme;
        }
      }
    });

    isListenerInitialized.value = true;
  };

  return { theme, initializeListeners };
});
```

**最佳实践**：
- 使用标志位避免重复初始化
- 在 Store 初始化时调用一次
- 处理数据格式的兼容性（字符串或对象）
- 添加类型验证确保数据安全

### 5. 初始化顺序

在应用启动时按以下顺序初始化：

```typescript
// 1. 创建 Pinia 实例
const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

// 2. 初始化存储缓存
await initAllStorageCaches();

// 3. 挂载到 Vue 应用
app.use(pinia);

// 4. 使用 Store
const store = useThemeStore();
```

## 🔍 调试

### 查看存储缓存

```typescript
import { getStorageCache } from '@/stores/adapters/chromeStorageAdapter';

// 查看 local 存储缓存
const localCache = getStorageCache('local');
console.log('Local cache:', localCache);

// 查看 sync 存储缓存
const syncCache = getStorageCache('sync');
console.log('Sync cache:', syncCache);
```

### 清空存储缓存

```typescript
import { clearStorageCache } from '@/stores/adapters/chromeStorageAdapter';

// 清空 local 存储缓存
clearStorageCache('local');

// 清空 sync 存储缓存
clearStorageCache('sync');
```

### 查看 Chrome Storage

在 Chrome DevTools 中查看存储数据：

1. 打开 DevTools（F12）
2. 进入 "Application" 标签
3. 左侧选择 "Storage" → "Extension"
4. 查看 "Local Storage"、"Sync Storage"、"Session Storage"

## 📖 参考资料

- [Pinia 官方文档](https://pinia.vuejs.org/)
- [pinia-plugin-persistedstate 官方文档](https://prazdevs.github.io/pinia-plugin-persistedstate/zh/guide/)
- [Chrome Storage API 文档](https://developer.chrome.com/docs/extensions/reference/storage/)
- [项目开发规范](../../../docs/项目开发规范.md)
- [CSS 开发规范](../../../docs/CSS开发规范.md)
