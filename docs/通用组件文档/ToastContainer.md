# ToastContainer 组件

## 概述

ToastContainer 是一个全局 Toast 通知系统组件，用于在应用中显示成功、错误等状态消息通知。

## 功能特性

- ✅ 支持成功（success）和错误（error）两种通知类型
- ✅ 自动 3 秒后消失
- ✅ 从右上角滑入动画效果
- ✅ 支持深色/浅色主题自动切换
- ✅ 点击通知可手动关闭
- ✅ 支持同时显示多个通知
- ✅ 使用全局 CSS 变量，样式统一

## 组件位置

```
src/components/ToastContainer/
├── index.vue       # 组件本体
└── types.ts        # ToastConfig 等类型
```

## Props

该组件不接收任何 Props。

## Methods

### showToast(message, type)

显示 Toast 通知。

**参数：**
- `message` (String) - 通知消息内容
- `type` (String) - 通知类型，可选值：`'success'`（默认）或 `'error'`

**返回值：**
无

**示例：**
```vue
<script setup lang="ts">
import { ref } from 'vue';
import ToastContainer from '../../components/ToastContainer/index.vue';

const toastContainer = ref<any>(null);

const showSuccess = () => {
  toastContainer.value?.showToast('操作成功', 'success');
};

const showError = () => {
  toastContainer.value?.showToast('操作失败', 'error');
};
</script>
```

## Events

该组件不触发任何事件。

## 使用示例

### 基础使用

```vue
<template>
  <div>
    <button @click="showSuccess">显示成功通知</button>
    <button @click="showError">显示错误通知</button>
    
    <toast-container ref="toastContainer" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ToastContainer from '../../components/ToastContainer/index.vue';

const toastContainer = ref<any>(null);

const showSuccess = () => {
  toastContainer.value?.showToast('操作成功', 'success');
};

const showError = () => {
  toastContainer.value?.showToast('操作失败', 'error');
};
</script>
```

### 在工具页面中使用

```vue
<template>
  <div class="app">
    <div class="main-content">
      <button class="btn btn-primary" @click="handleSave">保存</button>
    </div>
    
    <toast-container ref="toastContainer" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ToastContainer from '../../components/ToastContainer/index.vue';

const toastContainer = ref<any>(null);

const handleSave = () => {
  try {
    // 执行保存逻辑
    saveData();
    
    // 显示成功通知
    toastContainer.value?.showToast('保存成功', 'success');
  } catch (error) {
    // 显示错误通知
    toastContainer.value?.showToast('保存失败：' + error.message, 'error');
  }
};
</script>
```

## 样式说明

组件使用全局 CSS 变量，自动适配主题：

- `--bg-card` - 通知卡片背景色
- `--border-light` - 边框颜色
- `--text-primary` - 文字颜色
- `--success` - 成功状态色（绿色）
- `--danger` - 错误状态色（红色）
- `--shadow-lg` - 阴影效果

## 注意事项

1. **引入全局样式**
   使用 ToastContainer 组件前，确保已引入全局样式：
   ```javascript
   import '../../styles/reset.scss';
   import '../../styles/global.scss';
   ```

2. **ref 调用**
   组件方法通过 ref 调用，使用可选链操作符避免错误：
   ```javascript
   this.$refs.toastContainer?.showToast('消息', 'success');
   ```

3. **自动消失**
   通知会在 3 秒后自动消失，无需手动清除。

4. **手动关闭**
   用户可以点击通知来手动关闭。

5. **多个通知**
   支持同时显示多个通知，会自动堆叠显示。

6. **位置固定**
   通知容器固定在页面右上角，不会随页面滚动。

## 最佳实践

1. **成功操作后显示**
   ```javascript
   this.$refs.toastContainer?.showToast('保存成功', 'success');
   ```

2. **错误处理时显示**
   ```javascript
   try {
     // 操作逻辑
   } catch (error) {
     this.$refs.toastContainer?.showToast('操作失败', 'error');
   }
   ```

3. **异步操作完成时显示**
   ```javascript
   async function fetchData() {
     try {
       const data = await api.getData();
       this.$refs.toastContainer?.showToast('数据加载成功', 'success');
     } catch (error) {
       this.$refs.toastContainer?.showToast('数据加载失败', 'error');
     }
   }
   ```

## 相关链接

- [全局 CSS 文档](组件开发规范.md#全局-css-开发规范)
- [组件汇总文档](组件开发规范.md)
