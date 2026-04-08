# ToastContainer 组件

> **创建日期**：2026-04-08
> **最后更新**：2026-04-08

## 概述

ToastContainer 是一个全局 Toast 通知系统组件，用于在应用中显示成功、错误等状态消息通知。

## 功能特性

- ✅ 支持成功（success）和错误（error）两种通知类型
- ✅ 可配置自动消失时间（默认 3 秒）
- ✅ 从左下角滑入动画效果
- ✅ 支持深色/浅色主题自动切换
- ✅ 点击关闭按钮可手动关闭
- ✅ 鼠标悬停时暂停自动关闭倒计时
- ✅ 支持同时显示多个通知
- ✅ 使用全局 CSS 变量，样式统一
- ✅ 现代化的视觉设计（渐变背景、进度条、SVG 图标）

## 组件位置

```
src/components/ToastContainer/
├── index.vue       # 组件本体
└── types.ts        # ToastConfig 等类型
```

## Props

该组件不接收任何 Props。

## Methods

### showToast(message, type, duration)

显示 Toast 通知。

**参数：**
- `message` (String) - 通知消息内容
- `type` (String) - 通知类型，可选值：`'success'`（默认）或 `'error'`
- `duration` (Number) - 自动关闭时间（毫秒），默认 3000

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
  toastContainer.value?.showToast('操作失败', 'error', 5000);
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
    saveData();
    toastContainer.value?.showToast('保存成功', 'success');
  } catch (error) {
    toastContainer.value?.showToast('保存失败：' + error.message, 'error');
  }
};
</script>
```

## 样式说明

组件使用全局 CSS 变量，自动适配主题：

- `--bg-card` - 通知卡片背景色
- `--bg-hover` - 关闭按钮悬停背景色
- `--text-primary` - 主要文字颜色
- `--text-secondary` - 次要文字颜色
- `--success` - 成功状态色（绿色）
- `--danger` - 错误状态色（红色）

### 视觉特性

1. **位置**：固定在页面左下角，不随页面滚动
2. **图标**：使用 SVG 图标，支持渐变背景
3. **进度条**：底部显示倒计时进度条
4. **动画**：从左侧滑入，带有缩放效果
5. **悬停效果**：鼠标悬停时暂停倒计时，卡片轻微上浮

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
   toastContainer.value?.showToast('消息', 'success');
   ```

3. **自动消失**
   通知会在指定时间后自动消失，默认 3 秒。

4. **手动关闭**
   用户可以点击关闭按钮来手动关闭通知。

5. **暂停倒计时**
   鼠标悬停在通知上时，会暂停自动关闭倒计时，移开后继续。

6. **多个通知**
   支持同时显示多个通知，会自动从下到上堆叠显示。

## 最佳实践

1. **成功操作后显示**
   ```javascript
   toastContainer.value?.showToast('保存成功', 'success');
   ```

2. **错误处理时显示**
   ```javascript
   try {
     // 操作逻辑
   } catch (error) {
     toastContainer.value?.showToast('操作失败', 'error');
   }
   ```

3. **异步操作完成时显示**
   ```javascript
   async function fetchData() {
     try {
       const data = await api.getData();
       toastContainer.value?.showToast('数据加载成功', 'success');
     } catch (error) {
       toastContainer.value?.showToast('数据加载失败', 'error');
     }
   }
   ```

4. **自定义显示时间**
   ```javascript
   // 显示 5 秒
   toastContainer.value?.showToast('重要通知', 'success', 5000);
   ```

## 相关链接

- [全局 CSS 文档](组件开发规范.md#全局-css-开发规范)
- [组件汇总文档](组件开发规范.md)

## 更新日志

| 日期 | 版本 | 更新内容 |
|------|------|---------|
| 2026-04-08 | v1.0.0 | 初始创建 |
