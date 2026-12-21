<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['toast', toast.type, { 'toast-paused': toast.paused }]"
        @mouseenter="pauseTimer(toast.id)"
        @mouseleave="resumeTimer(toast.id)"
      >
        <div class="toast-content">
          <div class="toast-icon-wrapper">
            <svg
              v-if="toast.type === 'success'"
              class="toast-icon-svg"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <svg
              v-else
              class="toast-icon-svg"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10 14L12 12M12 12L14 10M12 12L10 10M12 12L14 14M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close" title="关闭" @click.stop="removeToast(toast.id)">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M6 18L18 6M6 6L18 18"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
        <div class="toast-progress" :style="{ animationDuration: `${toast.duration}ms` }" />
      </div>
    </transition-group>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import type { ToastType, ToastConfig } from './types';

// ====================================
// 响应式状态
// ====================================

/**
 * Toast 列表
 * @type {Ref<ToastConfig[]>}
 */
const toasts = ref<ToastConfig[]>([]);

/**
 * Toast ID 计数器
 * @type {Ref<number>}
 */
const toastId = ref<number>(0);

/**
 * Toast 定时器映射表
 * @type {Map<number, { timer: number; remaining: number; start: number }>}
 */
const timers = new Map<number, { timer: number; remaining: number; start: number }>();

// ====================================
// Toast 操作方法
// ====================================

/**
 * 显示 Toast
 * @description 创建一个新的 Toast，在指定时间后自动移除
 * @param {string} message - Toast 消息内容
 * @param {ToastType} type - Toast 类型，默认 'success'
 * @param {number} duration - 自动关闭时间（毫秒），默认 3000
 */
const showToast = (message: string, type: ToastType = 'success', duration: number = 3000): void => {
  const id = ++toastId.value;
  const toast: ToastConfig = {
    id,
    message,
    type,
    duration,
    paused: false
  };
  toasts.value.push(toast);

  const startTime = Date.now();
  const timer = window.setTimeout(() => {
    removeToast(id);
  }, duration);

  timers.set(id, {
    timer,
    remaining: duration,
    start: startTime
  });
};

/**
 * 移除 Toast
 * @description 根据指定的 ID 从列表中移除 Toast，并清除对应的定时器
 * @param {number} id - Toast 的唯一标识
 */
const removeToast = (id: number): void => {
  const index = toasts.value.findIndex(t => t.id === id);
  if (index > -1) {
    toasts.value.splice(index, 1);
  }
  
  const timerInfo = timers.get(id);
  if (timerInfo) {
    clearTimeout(timerInfo.timer);
    timers.delete(id);
  }
};

/**
 * 暂停定时器
 * @description 鼠标悬停时暂停 Toast 的自动关闭定时器，并同步暂停进度条动画
 * @param {number} id - Toast 的唯一标识
 */
const pauseTimer = (id: number): void => {
  const timerInfo = timers.get(id);
  if (timerInfo) {
    clearTimeout(timerInfo.timer);
    timerInfo.remaining -= Date.now() - timerInfo.start;
    
    const toast = toasts.value.find(t => t.id === id);
    if (toast) {
      toast.paused = true;
    }
  }
};

/**
 * 恢复定时器
 * @description 鼠标离开时恢复 Toast 的自动关闭定时器，并同步恢复进度条动画
 * @param {number} id - Toast 的唯一标识
 */
const resumeTimer = (id: number): void => {
  const timerInfo = timers.get(id);
  if (timerInfo && timerInfo.remaining > 0) {
    timerInfo.start = Date.now();
    timerInfo.timer = window.setTimeout(() => {
      removeToast(id);
    }, timerInfo.remaining);
    
    const toast = toasts.value.find(t => t.id === id);
    if (toast) {
      toast.paused = false;
    }
  }
};

// 暴露方法给父组件使用
defineExpose({
  showToast,
  removeToast
});
</script>

<style lang="scss" scoped>
// ====================================
// Toast 容器样式
// ====================================

/**
 * Toast 容器
 * 固定在左下角，不阻挡底层交互
 */
.toast-container {
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 2000;
  display: flex;
  flex-direction: column-reverse;
  gap: 12px;
  pointer-events: none;
  max-width: 400px;
}

// ====================================
// Toast 项样式
// ====================================

/**
 * Toast 项
 * 支持悬停效果，带过渡动画
 */
.toast {
  pointer-events: auto;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  background: var(--bg-card);
  box-shadow: 
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  /**
   * 悬停效果
   * 增强阴影，轻微上浮
   */
  &:hover {
    box-shadow: 
      0 8px 24px rgba(0, 0, 0, 0.12),
      0 0 0 1px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  /**
   * 成功类型
   * 图标和进度条使用绿色渐变
   */
  &.success {
    .toast-icon-wrapper {
      background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
    }
    .toast-progress {
      background: linear-gradient(90deg, var(--success) 0%, #059669 100%);
    }
  }

  /**
   * 错误类型
   * 图标和进度条使用红色渐变
   */
  &.error {
    .toast-icon-wrapper {
      background: linear-gradient(135deg, var(--danger) 0%, #dc2626 100%);
    }
    .toast-progress {
      background: linear-gradient(90deg, var(--danger) 0%, #dc2626 100%);
    }
  }
}

/**
 * Toast 内容区域
 * 使用 flex 布局，包含图标、消息和关闭按钮
 */
.toast-content {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  padding-right: 12px;
}

/**
 * Toast 图标容器
 * 使用渐变背景，圆角矩形
 */
.toast-icon-wrapper {
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

/**
 * Toast 图标 SVG
 * 固定尺寸
 */
.toast-icon-svg {
  width: 20px;
  height: 20px;
}

/**
 * Toast 消息
 * 占据剩余空间，支持换行
 */
.toast-message {
  flex: 1;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  word-break: break-word;
}

/**
 * Toast 关闭按钮
 * 透明背景，悬停时显示背景
 */
.toast-close {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  opacity: 0.6;

  /**
   * 悬停效果
   * 显示背景，提高不透明度
   */
  &:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
    opacity: 1;
  }

  /**
   * SVG 图标
   * 固定尺寸
   */
  svg {
    width: 16px;
    height: 16px;
  }
}

/**
 * Toast 进度条
 * 底部显示剩余时间
 */
.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  width: 100%;
  transform-origin: left;
  animation: progress linear forwards;
  opacity: 0.8;
}

/**
 * Toast 暂停状态
 * 进度条动画暂停
 */
.toast-paused .toast-progress {
  animation-play-state: paused;
}

/**
 * 进度条动画
 * 从右向左收缩
 */
@keyframes progress {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}

// ====================================
// Toast 动画
// ====================================

/**
 * Toast 进入/离开动画
 * 使用平滑的过渡效果
 */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/**
 * Toast 进入初始状态
 * 从左侧滑入，透明度为 0，轻微缩放
 */
.toast-enter-from {
  opacity: 0;
  transform: translateX(-100%) scale(0.9);
}

/**
 * Toast 离开最终状态
 * 向左侧滑出，透明度为 0，轻微缩放
 */
.toast-leave-to {
  opacity: 0;
  transform: translateX(-100%) scale(0.9);
}

/**
 * Toast 移动动画
 * 位置变化时的过渡效果
 */
.toast-move {
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
