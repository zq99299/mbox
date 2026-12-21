<!-- SPDX-License-Identifier: AGPL-3.0-only -->
<!-- Copyright (c) 2026 mrcode -->

<template>
  <div
    class="editable-label"
    :class="labelClasses"
    :style="labelStyle"
    @mouseenter="!disabled && handleMouseEnter()"
    @mouseleave="!disabled && handleMouseLeave()"
    @click="!disabled && startEdit()"
  >
    <template v-if="!isEditing">
      <div class="label-text-wrapper">
        <span
          ref="textRef"
          class="label-text"
          :style="textStyle"
          :title="modelValue"
        >
          <span class="label-content">{{ modelValue }}</span>
          <span v-if="isOverflow" class="label-content">{{ modelValue }}</span>
        </span>
      </div>
      <span v-if="isHovered && !disabled" class="edit-icon">✏️</span>
    </template>

    <input
      v-else
      ref="inputRef"
      v-model="editValue"
      class="label-input"
      :style="{ maxWidth: `${maxWidth}px` }"
      @blur="saveEdit"
      @keydown.enter="saveEdit"
      @keydown.escape="cancelEdit"
    >
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, nextTick, onMounted, watch } from 'vue';

/**
 * EditableLabel 可编辑标签组件
 *
 * 支持点击编辑，悬停显示编辑图标
 * 支持最小/最大宽度限制，超长文本滚动显示（跑马灯效果）
 *
 * @example
 * ```vue
 * <EditableLabel v-model="title" :min-width="60" :max-width="200" />
 * ```
 */
defineOptions({
  name: 'EditableLabel'
});

// ====================================
// 类型定义
// ====================================

/**
 * 滚动模式类型
 * - hover: 悬停时滚动
 * - auto: 自动滚动
 */
type ScrollMode = 'hover' | 'auto';

/**
 * 组件 Props 接口
 */
interface Props {
  /** 标签文本内容 */
  modelValue: string;
  /** 最小宽度（px） */
  minWidth?: number;
  /** 最大宽度（px） */
  maxWidth?: number;
  /** 滚动模式：hover 悬停时滚动，auto 自动滚动 */
  scrollMode?: ScrollMode;
  /** 滚动周期（秒），值越大滚动越慢 */
  scrollSpeed?: number;
  /** 是否禁用编辑，禁用时不响应点击、不显示编辑图标、半透明样式 */
  disabled?: boolean;
}

/**
 * 组件 Emits 接口
 */
interface Emits {
  /**
   * 更新标签文本事件
   */
  (e: 'update:modelValue', value: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  minWidth: 60,
  maxWidth: 200,
  scrollMode: 'auto',
  scrollSpeed: 15,
  disabled: false
});

const emit = defineEmits<Emits>();

// ====================================
// 响应式状态
// ====================================

/**
 * 是否处于编辑状态
 */
const isEditing = ref<boolean>(false);

/**
 * 是否处于悬停状态
 */
const isHovered = ref<boolean>(false);

/**
 * 文本是否溢出容器
 */
const isOverflow = ref<boolean>(false);

/**
 * 编辑中的临时值
 */
const editValue = ref<string>('');

/**
 * 输入框 DOM 引用
 */
const inputRef = ref<HTMLInputElement | null>(null);

/**
 * 文本容器 DOM 引用
 */
const textRef = ref<HTMLSpanElement | null>(null);

// ====================================
// 计算属性
// ====================================

/**
 * 标签容器样式
 */
const labelStyle = computed(() => ({
  minWidth: `${props.minWidth}px`,
  maxWidth: `${props.maxWidth}px`
}));

/**
 * 标签容器类名
 */
const labelClasses = computed(() => ({
  'is-editing': isEditing.value,
  'is-hovered': isHovered.value,
  'is-overflow': isOverflow.value,
  'is-auto-scroll': props.scrollMode === 'auto',
  'is-disabled': props.disabled
}));

/**
 * 文本样式（包含动画时长）
 */
const textStyle = computed(() => {
  if (!isOverflow.value) return {};
  return {
    animationDuration: `${props.scrollSpeed}s`
  };
});

// ====================================
// 工具方法
// ====================================

/**
 * 检测文本是否溢出容器
 * 通过比较内容实际宽度与容器宽度判断
 */
const checkOverflow = (): void => {
  if (textRef.value) {
    const content = textRef.value.querySelector('.label-content');
    if (content) {
      isOverflow.value = content.scrollWidth > textRef.value.parentElement!.clientWidth + 20;
    }
  }
};

// ====================================
// 事件处理方法
// ====================================

/**
 * 处理鼠标进入事件
 */
const handleMouseEnter = (): void => {
  isHovered.value = true;
};

/**
 * 处理鼠标离开事件
 */
const handleMouseLeave = (): void => {
  isHovered.value = false;
};

/**
 * 开始编辑模式
 * 将标签切换为输入框，并自动聚焦和全选
 */
const startEdit = async (): Promise<void> => {
  if (isEditing.value || props.disabled) return;

  isEditing.value = true;
  editValue.value = props.modelValue;

  await nextTick();

  if (inputRef.value) {
    inputRef.value.focus();
    inputRef.value.select();
  }
};

/**
 * 保存编辑内容
 * 触发 update:modelValue 事件，退出编辑模式
 */
const saveEdit = (): void => {
  if (!isEditing.value) return;

  const trimmedValue = editValue.value.trim();

  if (trimmedValue) {
    emit('update:modelValue', trimmedValue);
  }

  isEditing.value = false;
};

/**
 * 取消编辑
 * 放弃修改，退出编辑模式
 */
const cancelEdit = (): void => {
  isEditing.value = false;
  editValue.value = props.modelValue;
};

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后检测文本溢出
 */
onMounted(() => {
  nextTick(() => {
    checkOverflow();
  });
});

// ====================================
// 监听器
// ====================================

/**
 * 监听文本内容变化，重新检测溢出
 */
watch(() => props.modelValue, () => {
  nextTick(() => {
    checkOverflow();
  });
});
</script>

<style lang="scss" scoped>
.editable-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: text;
  transition: all 0.2s ease;
  box-sizing: border-box;
  user-select: none;
  overflow: hidden;
  flex-shrink: 0;

  &.is-hovered {
    border-color: var(--border-light);
    border-style: dashed;
    background: var(--bg-hover);
  }

  &.is-editing {
    border-color: var(--accent);
    border-style: solid;
    background: var(--bg-card);
    user-select: text;
  }

  &.is-overflow {
    .label-text-wrapper {
      mask-image: linear-gradient(
        to right,
        transparent,
        black 8px,
        black calc(100% - 8px),
        transparent
      );
    }

    .label-text {
      animation: marquee var(--scroll-speed, 8s) linear infinite;
      animation-play-state: paused;
    }

    &.is-hovered .label-text {
      animation-play-state: running;
    }

    &.is-auto-scroll .label-text {
      animation-play-state: running;
    }
  }

  &.is-disabled {
    cursor: default;
    opacity: 0.5;
  }
}

.label-text-wrapper {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}

.label-text {
  display: inline-flex;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.label-content {
  flex-shrink: 0;
  padding-right: 20px;
}

@keyframes marquee {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}

.edit-icon {
  font-size: 12px;
  opacity: 0.6;
  flex-shrink: 0;
}

.label-input {
  width: 100%;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  font-family: inherit;
  padding: 0;
  margin: 0;

  &::placeholder {
    color: var(--text-placeholder);
  }
}
</style>
