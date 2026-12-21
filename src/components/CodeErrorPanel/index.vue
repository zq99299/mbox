<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div
    ref="panelRef"
    :class="['code-error-panel', { 'code-error-panel-collapsed': collapsed }]"
    :style="panelStyle"
  >
    <!-- 标题栏（可拖动） -->
    <div class="code-error-panel-header" @mousedown="startDrag">
      <div class="code-error-panel-header-left">
        <span class="code-error-panel-icon">❌</span>
        <span class="code-error-panel-title">{{ error.title }}</span>
      </div>
      <div class="code-error-panel-header-right">
        <button class="code-error-panel-btn" title="折叠" @click.stop="toggleCollapse">
          <svg
            v-if="!collapsed"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 15L12 9L18 15"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg
            v-else
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
        <button class="code-error-panel-btn" title="关闭" @click.stop="handleClose">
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
    </div>

    <!-- 内容区域 -->
    <div v-show="!collapsed" class="code-error-panel-body">
      <!-- 位置信息 -->
      <div v-if="error.errorLine" class="code-error-panel-location">
        📍 第 {{ error.errorLine }} 行
        <span v-if="error.errorColumn">，第 {{ error.errorColumn }} 列</span>
      </div>

      <!-- 错误信息 -->
      <div class="code-error-panel-message">
        {{ error.message }}
      </div>

      <!-- 代码定位示意图 -->
      <div v-if="error.codeSnippet" ref="codeSnippetRef" class="code-error-panel-code">
        <pre><code>{{ error.codeSnippet }}</code></pre>
      </div>

      <!-- 修复建议 -->
      <div v-if="error.suggestion" class="code-error-panel-suggestion">
        💡 {{ error.suggestion }}
      </div>

      <!-- 原始错误信息（可展开） -->
      <div v-if="error.rawError" class="code-error-panel-raw">
        <button class="code-error-panel-raw-toggle" @click="showRawError = !showRawError">
          {{ showRawError ? '▼ 隐藏' : '▶ 查看' }}原始错误信息
        </button>
        <div v-if="showRawError" class="code-error-panel-raw-content">
          <pre>{{ error.rawError }}</pre>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div v-if="error.action" class="code-error-panel-actions">
        <button class="code-error-panel-action-btn" @click="handleActionClick">
          {{ error.action.label }}
        </button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, onMounted, nextTick, watch } from 'vue';
import type { CodeErrorConfig, PanelInitialPosition, PanelPosition } from './types';
import { useDraggable } from './composables/useDraggable';
import { calculatePanelPosition, isPositionPreset } from './utils/positionCalculator';

/**
 * CodeErrorPanel 组件
 *
 * 代码错误面板组件，用于展示代码相关的错误详情
 * 支持拖动、折叠、关闭
 *
 * @module components/CodeErrorPanel
 */

/**
 * 组件 Props 接口
 */
interface Props {
  /**
   * 错误配置
   */
  error: CodeErrorConfig;
  /**
   * 是否默认折叠
   * @default false
   */
  defaultCollapsed?: boolean;
  /**
   * 初始位置
   * @description 支持预设位置（如 'center'、'top-left'）或精确坐标（如 { x: 100, y: 200 }）
   * @default 'center'
   */
  initialPosition?: PanelInitialPosition;
}

const props = withDefaults(defineProps<Props>(), {
  defaultCollapsed: false,
  initialPosition: 'center',
});

/**
 * 组件 Emits 接口
 */
interface Emits {
  /**
   * 关闭事件
   */
  (e: 'close'): void;
}

const emit = defineEmits<Emits>();

// ====================================
// 组件引用
// ====================================

/**
 * 面板元素引用
 */
const panelRef = ref<HTMLElement | null>(null);

/**
 * 代码片段容器引用
 */
const codeSnippetRef = ref<HTMLElement | null>(null);

// ====================================
// 响应式状态
// ====================================

/**
 * 是否折叠
 */
const collapsed = ref(props.defaultCollapsed);

/**
 * 是否显示原始错误信息
 */
const showRawError = ref(false);

// ====================================
// 拖动逻辑
// ====================================

const { position, isDragging, startDrag, updatePosition } = useDraggable(panelRef, {
  constrainToViewport: true,
  margin: 20,
});

// ====================================
// 计算属性
// ====================================

/**
 * 面板样式
 */
const panelStyle = computed(() => ({
  left: `${position.value.x}px`,
  top: `${position.value.y}px`,
  cursor: isDragging.value ? 'grabbing' : 'default',
}));

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后计算初始位置
 * 根据配置计算面板位置，确保完全可见
 */
onMounted(() => {
  nextTick(() => {
    if (panelRef.value) {
      const panelWidth = panelRef.value.offsetWidth;
      const panelHeight = panelRef.value.offsetHeight;
      const margin = 20;

      let calculatedPosition: PanelPosition;

      if (isPositionPreset(props.initialPosition)) {
        calculatedPosition = calculatePanelPosition(
          props.initialPosition,
          panelWidth,
          panelHeight,
          margin
        );
      } else {
        calculatedPosition = props.initialPosition;
      }

      updatePosition(calculatedPosition);
    }

    scrollToErrorMarker();
  });
});

/**
 * 滚动代码片段到错误标记位置
 */
const scrollToErrorMarker = (): void => {
  if (!codeSnippetRef.value || !props.error.codeSnippet) return;

  const codeElement = codeSnippetRef.value.querySelector('code');
  if (!codeElement) return;

  const text = codeElement.textContent || '';
  const lines = text.split('\n');
  
  // 查找错误标记行（包含 ^ 的行）
  let errorMarkerLineIndex = -1;
  let errorMarkerColumn = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const caretIndex = lines[i].indexOf('^');
    if (caretIndex !== -1) {
      errorMarkerLineIndex = i;
      errorMarkerColumn = caretIndex;
      break;
    }
  }

  if (errorMarkerColumn === -1) return;

  // 计算字符宽度（使用等宽字体）
  const charWidth = 7.2; // 12px 字体的平均字符宽度
  const containerWidth = codeSnippetRef.value.clientWidth;
  
  // 计算滚动位置，使错误标记居中显示
  const scrollLeft = Math.max(0, errorMarkerColumn * charWidth - containerWidth / 2);
  
  codeSnippetRef.value.scrollLeft = scrollLeft;
};

// 监听 codeSnippet 变化，自动滚动到错误标记
watch(() => props.error.codeSnippet, () => {
  nextTick(() => {
    scrollToErrorMarker();
  });
});

// ====================================
// 事件处理方法
// ====================================

/**
 * 切换折叠状态
 */
const toggleCollapse = (): void => {
  collapsed.value = !collapsed.value;
};

/**
 * 处理关闭按钮点击
 */
const handleClose = (): void => {
  emit('close');
};

/**
 * 处理操作按钮点击
 */
const handleActionClick = (): void => {
  if (props.error.action) {
    props.error.action.onClick();
  }
};
</script>

<style lang="scss" scoped>
// ====================================
// CodeErrorPanel 容器样式
// ====================================

/**
 * CodeErrorPanel 容器
 * 固定定位，可拖动
 * 使用 flex 布局实现高度自适应
 */
.code-error-panel {
  position: fixed;
  z-index: 1000;
  width: 480px;
  max-width: calc(100vw - 40px);
  max-height: calc(100vh - 40px);
  border-radius: 12px;
  background: var(--bg-card);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &:hover {
    box-shadow:
      0 8px 24px rgba(0, 0, 0, 0.12),
      0 0 0 1px rgba(0, 0, 0, 0.08);
  }
}

// ====================================
// 标题栏样式
// ====================================

/**
 * 标题栏
 * 可拖动区域
 * 固定高度，不被压缩
 */
.code-error-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(135deg, var(--danger) 0%, #dc2626 100%);
  border-radius: 12px 12px 0 0;
  cursor: grab;
  user-select: none;
  flex-shrink: 0;

  &:active {
    cursor: grabbing;
  }
}

/**
 * 标题栏左侧
 */
.code-error-panel-header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
}

/**
 * 图标
 */
.code-error-panel-icon {
  font-size: 16px;
}

/**
 * 标题
 */
.code-error-panel-title {
  font-size: 14px;
  font-weight: 600;
}

/**
 * 标题栏右侧
 */
.code-error-panel-header-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

/**
 * 按钮
 */
.code-error-panel-btn {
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
 * 填充剩余空间，超出时显示滚动条
 */
.code-error-panel-body {
  padding: 16px;
  flex: 1;
  min-height: 0;
  max-height: 400px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--border-color);
    border-radius: 4px;

    &:hover {
      background: var(--text-secondary);
    }
  }
}

/**
 * 位置信息
 * 不被压缩
 */
.code-error-panel-location {
  font-size: 12px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  flex-shrink: 0;
}

/**
 * 错误信息
 * 不被压缩
 */
.code-error-panel-message {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  word-break: break-word;
  flex-shrink: 0;
}

/**
 * 代码片段区域
 * 不被压缩
 */
.code-error-panel-code {
  background: var(--bg-code);
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
  flex-shrink: 0;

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
 * 修复建议
 * 不被压缩
 */
.code-error-panel-suggestion {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 8px 12px;
  background: var(--bg-hover);
  border-radius: 6px;
  flex-shrink: 0;
}

/**
 * 原始错误信息区域
 * 不被压缩
 */
.code-error-panel-raw {
  margin-top: 8px;
  flex-shrink: 0;
}

/**
 * 原始错误信息切换按钮
 */
.code-error-panel-raw-toggle {
  width: 100%;
  padding: 8px 12px;
  font-size: 12px;
  color: var(--text-secondary);
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-hover);
    border-color: var(--accent);
    color: var(--accent);
  }
}

/**
 * 原始错误信息内容
 */
.code-error-panel-raw-content {
  margin-top: 8px;
  padding: 12px;
  background: var(--bg-code);
  border-radius: 6px;

  pre {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    line-height: 1.5;
    color: var(--text-secondary);
    white-space: pre-wrap;
    word-break: break-word;
  }
}

/**
 * 操作按钮区域
 * 不被压缩
 */
.code-error-panel-actions {
  display: flex;
  justify-content: flex-end;
  flex-shrink: 0;
}

/**
 * 操作按钮
 */
.code-error-panel-action-btn {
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
// 折叠状态样式
// ====================================

.code-error-panel-collapsed {
  .code-error-panel-header {
    border-radius: 12px;
  }
}
</style>
