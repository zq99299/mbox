<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div 
        v-for="toast in toasts" 
        :key="toast.id" 
        :class="['toast', toast.type]"
        @click="removeToast(toast.id)"
      >
        <span class="toast-icon">{{ toast.icon }}</span>
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </transition-group>
  </div>
</template>

<script>
export default {
  name: 'ToastContainer',
  data() {
    return {
      toasts: [],
      toastId: 0
    };
  },
  methods: {
    showToast(message, type = 'success') {
      const id = ++this.toastId;
      const toast = {
        id,
        message,
        type,
        icon: type === 'success' ? '✅' : '❌'
      };
      this.toasts.push(toast);
      
      setTimeout(() => {
        this.removeToast(id);
      }, 3000);
    },
    removeToast(id) {
      const index = this.toasts.findIndex(t => t.id === id);
      if (index > -1) {
        this.toasts.splice(index, 1);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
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

  &.success {
    border-left: 4px solid var(--success);
  }

  &.error {
    border-left: 4px solid var(--danger);
  }
}

.toast-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.toast-message {
  flex: 1;
  word-break: break-word;
}

// Toast 进入/离开动画
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

// Toast 离开状态
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
