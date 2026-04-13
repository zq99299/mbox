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
          <svg v-if="!collapsed" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 15L12 9L18 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="code-error-panel-btn" title="关闭" @click.stop="handleClose">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 内容区域 -->
    <div v-show="!collapsed" class="code-error-panel-body">
      <!-- 位置信息 -->
      <div v-if="displayLocation" class="code-error-panel-location">
        📍 {{ displayLocation }}
      </div>

      <!-- 错误信息 -->
      <div class="code-error-panel-message">{{ error.message }}</div>

      <!-- 代码片段 -->
      <div v-if="formattedCode" class="code-error-panel-code">
        <pre><code v-html="formattedCode"></code></pre>
      </div>

      <!-- 提示信息 -->
      <div v-if="error.hint" class="code-error-panel-hint">
        💡 {{ error.hint }}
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
import { computed, ref } from 'vue';
import type { CodeErrorConfig, DisplaySnippet, CharPosition } from './types';
import { useDraggable } from './composables/useDraggable';

/**
 * CodeErrorPanel 组件
 *
 * 代码错误面板组件，用于展示代码相关的错误详情
 * 支持拖动、折叠、关闭，以及单行长代码的特殊处理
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
}

const props = withDefaults(defineProps<Props>(), {
  defaultCollapsed: false,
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

// ====================================
// 响应式状态
// ====================================

/**
 * 是否折叠
 */
const collapsed = ref(props.defaultCollapsed);

// ====================================
// 拖动逻辑
// ====================================

const { position, isDragging, startDrag } = useDraggable(panelRef, {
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

/**
 * 显示的位置信息
 */
const displayLocation = computed(() => {
  if (props.error.location) {
    return props.error.location;
  }

  // 如果有字符位置信息（单行长代码），显示字符位置
  const snippet = displaySnippet.value;
  if (snippet?.isLongLine && snippet.charPosition) {
    return `第 ${snippet.charPosition.error}/${snippet.charPosition.total} 字符`;
  }

  // 否则显示行列信息
  if (props.error.errorLine) {
    const line = `第 ${props.error.errorLine} 行`;
    const column = props.error.errorColumn ? `，第 ${props.error.errorColumn} 列` : '';
    return line + column;
  }

  return undefined;
});

/**
 * 获取要显示的代码片段
 */
const displaySnippet = computed((): DisplaySnippet | null => {
  if (props.error.codeSnippet) {
    // 模式 2：使用已提取的代码片段
    return {
      code: props.error.codeSnippet,
      startLine: props.error.snippetStartLine || 1,
      errorLine: props.error.errorLine || 1,
      errorColumn: props.error.errorColumn,
      isLongLine: false,
      charPosition: undefined,
    };
  } else if (props.error.fullCode && props.error.errorLine) {
    // 模式 1：从完整代码中提取
    const lines = props.error.fullCode.split('\n');
    const contextLines = props.error.contextLines || 5;
    const errorLineIndex = props.error.errorLine - 1;

    // 边界情况处理
    // 1. 如果代码总行数 <= 提取范围，直接显示全部代码
    if (lines.length <= contextLines * 2 + 1) {
      const errorLineContent = lines[errorLineIndex] || '';

      // 特殊情况：单行长代码处理
      if (lines.length === 1 && errorLineContent.length > 100 && props.error.errorColumn) {
        return extractLongLineSnippet(errorLineContent, props.error.errorColumn);
      }

      return {
        code: props.error.fullCode,
        startLine: 1,
        errorLine: props.error.errorLine,
        errorColumn: props.error.errorColumn,
        isLongLine: false,
        charPosition: undefined,
      };
    }

    // 2. 计算提取范围，确保不越界
    let start = Math.max(0, errorLineIndex - contextLines);
    let end = Math.min(lines.length, errorLineIndex + contextLines + 1);

    // 3. 如果错误行在开头，调整提取范围
    if (errorLineIndex < contextLines) {
      end = Math.min(lines.length, contextLines * 2 + 1);
    }

    // 4. 如果错误行在结尾，调整提取范围
    if (errorLineIndex >= lines.length - contextLines) {
      start = Math.max(0, lines.length - contextLines * 2 - 1);
    }

    // 提取代码片段
    const snippet = lines.slice(start, end).join('\n');

    return {
      code: snippet,
      startLine: start + 1,
      errorLine: props.error.errorLine,
      errorColumn: props.error.errorColumn,
      isLongLine: false,
      charPosition: undefined,
    };
  }

  return null;
});

/**
 * 格式化后的代码片段
 */
const formattedCode = computed(() => {
  const snippet = displaySnippet.value;
  if (!snippet) return '';

  const lines = snippet.code.split('\n');
  const maxLineNum = snippet.startLine + lines.length - 1;
  const lineNumWidth = String(maxLineNum).length;

  return lines.map((line, index) => {
    const lineNum = snippet.startLine + index;
    const isErrorLine = lineNum === snippet.errorLine;

    // 添加行号（右对齐）
    const lineNumStr = String(lineNum).padStart(lineNumWidth, ' ');

    // 添加前缀和行内容
    const prefix = isErrorLine ? '>>>' : '   ';
    const lineContent = `${prefix}${lineNumStr}: ${escapeHtml(line)}`;

    // 如果是错误行且有列号，添加错误指示符
    if (isErrorLine && snippet.errorColumn) {
      const indicatorSpaces = '   ' + lineNumStr + ': ' + ' '.repeat(snippet.errorColumn - 1);
      return `${lineContent}\n${indicatorSpaces}^`;
    }

    return lineContent;
  }).join('\n');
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

/**
 * 提取单行长代码片段
 * @param line - 原始行内容
 * @param errorColumn - 错误列号
 * @returns 提取后的代码片段信息
 */
const extractLongLineSnippet = (line: string, errorColumn: number): DisplaySnippet => {
  const lineLength = line.length;
  const extractRadius = 60;
  const maxDisplayLength = 150;

  // 计算提取范围
  let start = Math.max(0, errorColumn - extractRadius - 1);
  let end = Math.min(lineLength, errorColumn + extractRadius);

  // 如果错误位置在开头或结尾，调整范围
  if (errorColumn <= extractRadius) {
    end = Math.min(lineLength, maxDisplayLength);
  } else if (errorColumn >= lineLength - extractRadius) {
    start = Math.max(0, lineLength - maxDisplayLength);
  }

  // 提取代码片段
  let snippet = line.slice(start, end);

  // 添加省略号提示
  if (start > 0) {
    snippet = '...' + snippet;
  }
  if (end < lineLength) {
    snippet = snippet + '...';
  }

  // 计算错误列在片段中的新位置
  const newErrorColumn = errorColumn - start + (start > 0 ? 3 : 0);

  return {
    code: snippet,
    startLine: 1,
    errorLine: 1,
    errorColumn: newErrorColumn,
    isLongLine: true,
    charPosition: {
      error: errorColumn,
      total: lineLength,
    } as CharPosition,
  };
};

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
 */
.code-error-panel {
  position: fixed;
  z-index: 1000;
  width: 480px;
  max-width: calc(100vw - 40px);
  border-radius: 12px;
  background: var(--bg-card);
  box-shadow:
    0 4px 12px rgba(0, 0, 0, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.05);
  transition: box-shadow 0.3s ease;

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
 */
.code-error-panel-body {
  padding: 16px;
  max-height: calc(100vh - 200px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/**
 * 位置信息
 */
.code-error-panel-location {
  font-size: 12px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
}

/**
 * 错误信息
 */
.code-error-panel-message {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
  line-height: 1.5;
  word-break: break-word;
}

/**
 * 代码片段区域
 */
.code-error-panel-code {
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
 * 提示信息
 */
.code-error-panel-hint {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 8px 12px;
  background: var(--bg-hover);
  border-radius: 6px;
}

/**
 * 操作按钮区域
 */
.code-error-panel-actions {
  display: flex;
  justify-content: flex-end;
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
