<template>
  <!-- Toast 容器：固定在右上角 -->
  <div class="toast-container">
    <!-- Toast 列表：使用过渡组动画 -->
    <transition-group name="toast">
      <!-- Toast 项：遍历渲染每个 toast -->
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :class="['toast', toast.type]"
        @click="removeToast(toast.id)"
      >
        <!-- Toast 图标 -->
        <span class="toast-icon">{{ toast.icon }}</span>
        <!-- Toast 消息 -->
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </transition-group>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

/**
 * Toast 类型枚举
 * 定义 Toast 的两种类型
 */
type ToastType = 'success' | 'error';

/**
 * Toast 配置接口
 * 定义 Toast 的数据结构
 */
interface ToastConfig {
  /**
   * Toast 唯一标识
   */
  id: number;
  /**
   * Toast 消息内容
   */
  message: string;
  /**
   * Toast 类型
   */
  type: ToastType;
  /**
   * Toast 图标
   */
  icon: string;
}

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

// ====================================
// Toast 操作方法
// ====================================

/**
 * 显示 Toast
 * @description 创建一个新的 Toast，3 秒后自动移除
 * @param {string} message - Toast 消息内容
 * @param {ToastType} type - Toast 类型，默认 'success'
 */
const showToast = (message: string, type: ToastType = 'success'): void => {
  const id = ++toastId.value;
  const toast: ToastConfig = {
    id,
    message,
    type,
    icon: type === 'success' ? '✅' : '❌'
  };
  toasts.value.push(toast);

  // 3 秒后自动移除
  setTimeout(() => {
    removeToast(id);
  }, 3000);
};

/**
 * 移除 Toast
 * @description 根据指定的 ID 从列表中移除 Toast
 * @param {number} id - Toast 的唯一标识
 */
const removeToast = (id: number): void => {
  const index = toasts.value.findIndex(t => t.id === id);
  if (index > -1) {
    toasts.value.splice(index, 1);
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
 * 固定在右上角，不阻挡底层交互
 */
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

/**
 * Toast 项
 * 支持点击移除，带过渡动画
 */
.toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border-radius: 8px;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  box-shadow: var(--shadow-lg);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  min-width: 280px;
  cursor: pointer;
  transition: all 0.3s ease;

  /**
   * 成功类型
   * 左侧绿色边框
   */
  &.success {
    border-left: 4px solid var(--success);
  }

  /**
   * 错误类型
   * 左侧红色边框
   */
  &.error {
    border-left: 4px solid var(--danger);
  }
}

/**
 * Toast 图标
 * 固定宽度，不缩放
 */
.toast-icon {
  font-size: 18px;
  flex-shrink: 0;
}

/**
 * Toast 消息
 * 占据剩余空间，支持换行
 */
.toast-message {
  flex: 1;
  word-break: break-word;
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
  transition: all 0.3s ease;
}

/**
 * Toast 进入初始状态
 * 从右侧滑入，透明度为 0
 */
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

/**
 * Toast 离开最终状态
 * 向右侧滑出，透明度为 0
 */
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
