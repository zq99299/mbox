<template>
  <div class="rich-toast-manager">
    <transition-group name="rich-toast">
      <RichToast
        v-for="toast in toasts"
        :key="toast.id"
        :toast="toast"
        @close="removeToast"
        @pause="pauseTimer"
        @resume="resumeTimer"
        @action="removeToast"
      />
    </transition-group>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import RichToast from '../RichToast/index.vue';
import type {
  RichToastConfig,
  ShowRichToastParams,
  RichToastAction,
} from '../RichToast/types';

/**
 * RichToastManager 组件
 *
 * 管理多个 RichToast 的显示、关闭和定时器
 *
 * @module components/RichToastManager
 */

/**
 * 组件名称
 */
defineOptions({
  name: 'RichToastManager',
});

// ====================================
// 响应式状态
// ====================================

/**
 * Toast 列表
 */
const toasts = ref<RichToastConfig[]>([]);

/**
 * Toast ID 计数器
 */
const toastId = ref<number>(0);

/**
 * Toast 定时器映射表
 */
const timers = new Map<number, { timer: number; remaining: number; start: number }>();

// ====================================
// Toast 操作方法
// ====================================

/**
 * 显示 RichToast
 * @description 创建一个新的 RichToast，在指定时间后自动移除
 * @param params - Toast 参数
 */
const showRichToast = (params: ShowRichToastParams): number => {
  const id = ++toastId.value;
  const duration = params.duration ?? 5000;

  const toast: RichToastConfig = {
    id,
    type: params.type ?? 'info',
    title: params.title,
    message: params.message,
    location: params.location,
    codeSnippet: params.codeSnippet,
    htmlContent: params.htmlContent,
    hint: params.hint,
    errorLine: params.errorLine,
    errorColumn: params.errorColumn,
    action: params.action,
    duration,
    paused: false,
  };

  toasts.value.push(toast);

  // 设置自动关闭定时器
  if (duration > 0) {
    const startTime = Date.now();
    const timer = window.setTimeout(() => {
      removeToast(id);
    }, duration);

    timers.set(id, {
      timer,
      remaining: duration,
      start: startTime,
    });
  }

  return id;
};

/**
 * 显示错误 Toast
 * @description 便捷方法，显示错误类型的 Toast
 * @param title - 标题
 * @param message - 主要信息
 * @param options - 其他选项
 */
const showError = (
  title: string,
  message: string,
  options?: Omit<ShowRichToastParams, 'type' | 'title' | 'message'>
): number => {
  return showRichToast({
    type: 'error',
    title,
    message,
    ...options,
  });
};

/**
 * 显示成功 Toast
 * @description 便捷方法，显示成功类型的 Toast
 * @param title - 标题
 * @param message - 主要信息
 * @param options - 其他选项
 */
const showSuccess = (
  title: string,
  message: string,
  options?: Omit<ShowRichToastParams, 'type' | 'title' | 'message'>
): number => {
  return showRichToast({
    type: 'success',
    title,
    message,
    ...options,
  });
};

/**
 * 显示信息 Toast
 * @description 便捷方法，显示信息类型的 Toast
 * @param title - 标题
 * @param message - 主要信息
 * @param options - 其他选项
 */
const showInfo = (
  title: string,
  message: string,
  options?: Omit<ShowRichToastParams, 'type' | 'title' | 'message'>
): number => {
  return showRichToast({
    type: 'info',
    title,
    message,
    ...options,
  });
};

/**
 * 显示警告 Toast
 * @description 便捷方法，显示警告类型的 Toast
 * @param title - 标题
 * @param message - 主要信息
 * @param options - 其他选项
 */
const showWarning = (
  title: string,
  message: string,
  options?: Omit<ShowRichToastParams, 'type' | 'title' | 'message'>
): number => {
  return showRichToast({
    type: 'warning',
    title,
    message,
    ...options,
  });
};

/**
 * 显示格式化错误 Toast
 * @description 专门用于格式化错误的便捷方法
 * @param error - 错误信息
 * @param code - 源代码
 * @param action - 操作按钮
 */
const showFormatError = (
  error: {
    message: string;
    line?: number;
    column?: number;
    detail?: string;
    codeSnippet?: string;
  },
  code?: string,
  action?: RichToastAction
): number => {
  const location = error.line
    ? `第 ${error.line} 行${error.column ? `，第 ${error.column} 列` : ''}`
    : undefined;

  // 如果没有提供代码片段，从源代码生成
  let codeSnippet = error.codeSnippet;
  if (!codeSnippet && code && error.line) {
    const lines = code.split('\n');
    const startLine = Math.max(1, error.line - 2);
    const endLine = Math.min(lines.length, error.line + 2);
    codeSnippet = lines.slice(startLine - 1, endLine).join('\n');
  }

  return showError('格式化失败', error.message, {
    location,
    codeSnippet,
    errorLine: error.line,
    errorColumn: error.column,
    hint: error.detail,
    action,
    duration: 8000, // 错误信息显示更长时间
  });
};

/**
 * 移除 Toast
 * @description 根据指定的 ID 从列表中移除 Toast，并清除对应的定时器
 * @param id - Toast 的唯一标识
 */
const removeToast = (id: number): void => {
  const index = toasts.value.findIndex((t) => t.id === id);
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
 * @description 鼠标悬停时暂停 Toast 的自动关闭定时器
 * @param id - Toast 的唯一标识
 */
const pauseTimer = (id: number): void => {
  const timerInfo = timers.get(id);
  if (timerInfo) {
    clearTimeout(timerInfo.timer);
    timerInfo.remaining -= Date.now() - timerInfo.start;

    const toast = toasts.value.find((t) => t.id === id);
    if (toast) {
      toast.paused = true;
    }
  }
};

/**
 * 恢复定时器
 * @description 鼠标离开时恢复 Toast 的自动关闭定时器
 * @param id - Toast 的唯一标识
 */
const resumeTimer = (id: number): void => {
  const timerInfo = timers.get(id);
  if (timerInfo && timerInfo.remaining > 0) {
    timerInfo.start = Date.now();
    timerInfo.timer = window.setTimeout(() => {
      removeToast(id);
    }, timerInfo.remaining);

    const toast = toasts.value.find((t) => t.id === id);
    if (toast) {
      toast.paused = false;
    }
  }
};

/**
 * 清除所有 Toast
 */
const clearAll = (): void => {
  timers.forEach((timerInfo) => {
    clearTimeout(timerInfo.timer);
  });
  timers.clear();
  toasts.value = [];
};

// 暴露方法给父组件使用
defineExpose({
  showRichToast,
  showError,
  showSuccess,
  showInfo,
  showWarning,
  showFormatError,
  removeToast,
  clearAll,
});
</script>

<style lang="scss" scoped>
// ====================================
// Toast 管理器容器样式
// ====================================

/**
 * Toast 管理器容器
 * 固定在左下角，不阻挡底层交互
 */
.rich-toast-manager {
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 2000;
  display: flex;
  flex-direction: column-reverse;
  gap: 12px;
  pointer-events: none;
  max-width: 420px;
}

// ====================================
// Toast 动画
// ====================================

/**
 * Toast 进入/离开动画
 */
.rich-toast-enter-active,
.rich-toast-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/**
 * Toast 进入初始状态
 */
.rich-toast-enter-from {
  opacity: 0;
  transform: translateX(-100%) scale(0.9);
}

/**
 * Toast 离开最终状态
 */
.rich-toast-leave-to {
  opacity: 0;
  transform: translateX(-100%) scale(0.9);
}

/**
 * Toast 移动动画
 */
.rich-toast-move {
  transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>
