<template>
  <div
    :class="['rich-toast', typeConfig.className, { 'rich-toast-paused': toast.paused }]"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 头部：图标、标题、关闭按钮 -->
    <div class="rich-toast-header">
      <div class="rich-toast-header-left">
        <span class="rich-toast-icon">{{ typeConfig.icon }}</span>
        <span class="rich-toast-title">{{ toast.title }}</span>
      </div>
      <button class="rich-toast-close" title="关闭" @click.stop="handleClose">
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

    <!-- 内容区域 -->
    <div class="rich-toast-body">
      <!-- 位置信息 -->
      <div v-if="toast.location" class="rich-toast-location">
        📍 {{ toast.location }}
      </div>

      <!-- 主要信息 -->
      <div class="rich-toast-message">{{ toast.message }}</div>

      <!-- 代码片段 -->
      <div v-if="toast.codeSnippet" class="rich-toast-code">
        <pre><code v-html="formattedCodeSnippet"></code></pre>
      </div>

      <!-- HTML 内容 -->
      <div v-if="toast.htmlContent" class="rich-toast-html" v-html="toast.htmlContent"></div>

      <!-- 提示信息 -->
      <div v-if="toast.hint" class="rich-toast-hint">
        💡 {{ toast.hint }}
      </div>
    </div>

    <!-- 操作按钮 -->
    <div v-if="toast.action" class="rich-toast-actions">
      <button class="rich-toast-action-btn" @click.stop="handleActionClick">
        {{ toast.action.label }}
      </button>
    </div>

    <!-- 进度条 -->
    <div
      v-if="toast.duration > 0"
      class="rich-toast-progress"
      :style="{ animationDuration: `${toast.duration}ms` }"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { RichToastConfig, RichToastTypeConfig } from './types';
import { RICH_TOAST_TYPE_CONFIGS } from './types';

/**
 * RichToast 组件
 *
 * 富文本 Toast 组件，支持多种类型、代码片段、HTML 内容和操作按钮
 *
 * @module components/RichToast
 */

/**
 * 组件 Props 接口
 */
interface Props {
  /**
   * Toast 配置
   */
  toast: RichToastConfig;
}

const props = defineProps<Props>();

/**
 * 组件 Emits 接口
 */
interface Emits {
  /**
   * 关闭事件
   */
  (e: 'close', id: number): void;
  /**
   * 暂停事件
   */
  (e: 'pause', id: number): void;
  /**
   * 恢复事件
   */
  (e: 'resume', id: number): void;
  /**
   * 操作按钮点击事件
   */
  (e: 'action', id: number): void;
}

const emit = defineEmits<Emits>();

// ====================================
// 计算属性
// ====================================

/**
 * 获取当前类型的配置
 */
const typeConfig = computed<RichToastTypeConfig>(() => {
  return RICH_TOAST_TYPE_CONFIGS[props.toast.type] || RICH_TOAST_TYPE_CONFIGS.info;
});

/**
 * 格式化代码片段
 * @description 为代码片段添加行号，并高亮错误行
 */
const formattedCodeSnippet = computed(() => {
  if (!props.toast.codeSnippet) return '';

  const lines = props.toast.codeSnippet.split('\n');
  const errorLine = props.toast.errorLine;

  return lines
    .map((line, index) => {
      const lineNum = index + 1;
      const isErrorLine = errorLine && lineNum === errorLine;
      const lineClass = isErrorLine ? 'code-line-error' : 'code-line';
      const prefix = isErrorLine ? '>>>' : '   ';
      const lineNumStr = String(lineNum).padStart(4, ' ');

      let content = `<span class="${lineClass}">${prefix}${lineNumStr}: ${escapeHtml(line)}</span>`;

      // 如果是错误行且有列号，添加指示符
      if (isErrorLine && props.toast.errorColumn) {
        const spaces = '   ' + lineNumStr + ': ' + ' '.repeat(props.toast.errorColumn - 1);
        content += `\n<span class="code-indicator">${spaces}^</span>`;
      }

      return content;
    })
    .join('\n');
});

// ====================================
// 工具方法
// ====================================

/**
 * HTML 转义
 * @param text - 原始文本
 * @returns 转义后的文本
 */
const escapeHtml = (text: string): string => {
  const htmlEntities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, (char) => htmlEntities[char] || char);
};

// ====================================
// 事件处理方法
// ====================================

/**
 * 处理关闭按钮点击
 */
const handleClose = (): void => {
  emit('close', props.toast.id);
};

/**
 * 处理鼠标进入
 */
const handleMouseEnter = (): void => {
  emit('pause', props.toast.id);
};

/**
 * 处理鼠标离开
 */
const handleMouseLeave = (): void => {
  emit('resume', props.toast.id);
};

/**
 * 处理操作按钮点击
 */
const handleActionClick = (): void => {
  if (props.toast.action) {
    props.toast.action.onClick();
  }
  emit('action', props.toast.id);
};
</script>

<style lang="scss" scoped>
// ====================================
// RichToast 容器样式
// ====================================

/**
 * RichToast 容器
 * 固定宽度，支持多种类型
 */
.rich-toast {
  position: relative;
  overflow: hidden;
  width: 420px;
  max-width: calc(100vw - 40px);
  border-radius: 12px;
  background: var(--bg-card);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  /**
   * 悬停效果
   */
  &:hover {
    box-shadow:
      0 8px 24px rgba(0, 0, 0, 0.12),
      0 0 0 1px rgba(0, 0, 0, 0.08);
    transform: translateY(-2px);
  }

  /**
   * 成功类型
   */
  &.rich-toast-success {
    .rich-toast-header {
      background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
    }
    .rich-toast-progress {
      background: linear-gradient(90deg, var(--success) 0%, #059669 100%);
    }
  }

  /**
   * 错误类型
   */
  &.rich-toast-error {
    .rich-toast-header {
      background: linear-gradient(135deg, var(--danger) 0%, #dc2626 100%);
    }
    .rich-toast-progress {
      background: linear-gradient(90deg, var(--danger) 0%, #dc2626 100%);
    }
  }

  /**
   * 信息类型
   */
  &.rich-toast-info {
    .rich-toast-header {
      background: linear-gradient(135deg, var(--info) 0%, #2563eb 100%);
    }
    .rich-toast-progress {
      background: linear-gradient(90deg, var(--info) 0%, #2563eb 100%);
    }
  }

  /**
   * 警告类型
   */
  &.rich-toast-warning {
    .rich-toast-header {
      background: linear-gradient(135deg, var(--warning) 0%, #d97706 100%);
    }
    .rich-toast-progress {
      background: linear-gradient(90deg, var(--warning) 0%, #d97706 100%);
    }
  }
}

// ====================================
// 头部样式
// ====================================

/**
 * 头部区域
 * 包含图标、标题和关闭按钮
 */
.rich-toast-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  color: white;
}

/**
 * 头部左侧
 * 包含图标和标题
 */
.rich-toast-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

/**
 * 图标
 */
.rich-toast-icon {
  font-size: 16px;
}

/**
 * 标题
 */
.rich-toast-title {
  font-size: 14px;
  font-weight: 600;
}

/**
 * 关闭按钮
 */
.rich-toast-close {
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border: none;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }

  svg {
    width: 14px;
    height: 14px;
  }
}

// ====================================
// 内容区域样式
// ====================================

/**
 * 内容区域
 */
.rich-toast-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/**
 * 位置信息
 */
.rich-toast-location {
  font-size: 12px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
}

/**
 * 主要信息
 */
.rich-toast-message {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  word-break: break-word;
}

/**
 * 代码片段区域
 */
.rich-toast-code {
  background: var(--bg-code);
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;

  pre {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.6;
    color: var(--text-primary);
  }

  code {
    white-space: pre;
  }
}

/**
 * 代码行样式
 */
.code-line {
  color: var(--text-primary);
}

/**
 * 错误代码行样式
 */
.code-line-error {
  color: var(--danger);
  font-weight: 600;
  background: rgba(239, 68, 68, 0.1);
  display: block;
  margin: 0 -12px;
  padding: 0 12px;
  border-left: 3px solid var(--danger);
}

/**
 * 错误指示符样式
 */
.code-indicator {
  color: var(--danger);
  font-weight: bold;
}

/**
 * HTML 内容区域
 */
.rich-toast-html {
  font-size: 13px;
  color: var(--text-primary);
  line-height: 1.5;
}

/**
 * 提示信息
 */
.rich-toast-hint {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 8px 12px;
  background: var(--bg-hover);
  border-radius: 6px;
}

// ====================================
// 操作按钮样式
// ====================================

/**
 * 操作按钮区域
 */
.rich-toast-actions {
  padding: 0 16px 16px;
  display: flex;
  justify-content: flex-end;
}

/**
 * 操作按钮
 */
.rich-toast-action-btn {
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--accent);
  background: var(--accent-light);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--accent);
    color: white;
  }
}

// ====================================
// 进度条样式
// ====================================

/**
 * 进度条
 */
.rich-toast-progress {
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
 * 暂停状态
 */
.rich-toast-paused .rich-toast-progress {
  animation-play-state: paused;
}

/**
 * 进度条动画
 */
@keyframes progress {
  from {
    transform: scaleX(1);
  }
  to {
    transform: scaleX(0);
  }
}
</style>
