<template>
  <!-- 响应式按钮组容器 -->
  <div class="responsive-button-group" ref="buttonGroupRef">
    <!-- 可见按钮容器 -->
    <div class="visible-buttons" ref="visibleButtonsRef">
      <!-- 按钮：遍历渲染每个按钮 -->
      <button
        v-for="(btn, index) in buttons"
        :key="btn.id || index"
        :ref="el => setButtonRef(el, index)"
        :class="['btn', btn.className || 'icon-btn', { 'hidden': isButtonHidden(index) }]"
        :title="btn.title"
        @click="handleButtonClick(btn)"
      >
        <!-- 按钮图标 -->
        <span v-if="btn.icon">{{ btn.icon }}</span>
        <!-- 按钮标签 -->
        <span v-if="btn.label">{{ btn.label }}</span>
      </button>
    </div>
    <!-- 更多下拉菜单：仅在按钮溢出时显示 -->
    <div class="more-dropdown" ref="moreDropdownRef" v-show="hasOverflowButtons">
      <!-- 更多按钮 -->
      <button
        ref="moreButtonRef"
        class="btn icon-btn more-btn"
        @click.stop="toggleMoreMenu"
        title="更多"
      >
        <span>⋯</span>
      </button>
      <!-- 更多菜单列表 -->
      <div class="more-menu" v-show="showMoreMenu">
        <!-- 溢出按钮项：遍历渲染每个溢出按钮 -->
        <div
          v-for="(btn, index) in overflowButtons"
          :key="btn.id || `overflow-${index}`"
          class="more-menu-item"
          :title="btn.title"
          @click.stop="handleButtonClick(btn); showMoreMenu = false"
        >
          <!-- 按钮图标 -->
          <span v-if="btn.icon">{{ btn.icon }}</span>
          <!-- 按钮标签 -->
          <span v-if="btn.label">{{ btn.label }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';

/**
 * 按钮配置接口
 * 定义按钮的数据结构
 */
interface ButtonConfig {
  /**
   * 按钮唯一标识（可选）
   */
  id?: string;
  /**
   * 按钮图标（可选）
   */
  icon?: string;
  /**
   * 按钮标签文本（可选）
   */
  label?: string;
  /**
   * 按钮标题（用于 tooltip）
   */
  title?: string;
  /**
   * 按钮自定义类名（可选）
   */
  className?: string;
  /**
   * 按钮点击回调函数（可选）
   */
  action?: () => void;
}

/**
 * 组件属性接口
 * 定义组件接收的 props
 */
interface ResponsiveButtonGroupProps {
  /**
   * 按钮数组
   */
  buttons: ButtonConfig[];
  /**
   * 最小可见按钮数量（可选，默认 2）
   */
  minVisibleButtons?: number;
  /**
   * 父容器引用（可选）
   */
  parentContainerRef?: HTMLElement | null;
}

// ====================================
// 组件属性定义
// ====================================

/**
 * 组件属性
 * @type {ResponsiveButtonGroupProps}
 */
const props = withDefaults(defineProps<ResponsiveButtonGroupProps>(), {
  minVisibleButtons: 2,
  parentContainerRef: null
});

// ====================================
// 组件事件定义
// ====================================

/**
 * 组件事件
 */
const emit = defineEmits<{
  /**
   * 按钮点击事件
   * @param {ButtonConfig} btn - 被点击的按钮配置
   */
  (e: 'button-click', btn: ButtonConfig): void;
}>();

// ====================================
// 响应式状态
// ====================================

/**
 * 按钮元素引用数组
 * @type {Ref<(HTMLElement | null)[]>}
 */
const buttonRefs = ref<(HTMLElement | null)[]>([]);

/**
 * 按钮宽度数组
 * @type {Ref<number[]>}
 */
const buttonWidths = ref<number[]>([]);

/**
 * 可见按钮数量
 * @type {Ref<number>}
 */
const visibleCount = ref<number>(0);

/**
 * 是否显示更多菜单
 * @type {Ref<boolean>}
 */
const showMoreMenu = ref<boolean>(false);

/**
 * 自身容器尺寸观察器
 * @type {Ref<ResizeObserver | null>}
 */
const resizeObserver = ref<ResizeObserver | null>(null);

/**
 * 父容器尺寸观察器
 * @type {Ref<ResizeObserver | null>}
 */
const parentResizeObserver = ref<ResizeObserver | null>(null);

/**
 * 更多按钮宽度
 * @type {Ref<number>}
 */
const moreButtonWidth = ref<number>(50);

/**
 * 是否已初始化
 * @type {Ref<boolean>}
 */
const isInitialized = ref<boolean>(false);

/**
 * 按钮组容器引用
 * @type {Ref<HTMLElement | null>}
 */
const buttonGroupRef = ref<HTMLElement | null>(null);

/**
 * 可见按钮容器引用
 * @type {Ref<HTMLElement | null>}
 */
const visibleButtonsRef = ref<HTMLElement | null>(null);

/**
 * 更多下拉菜单引用
 * @type {Ref<HTMLElement | null>}
 */
const moreDropdownRef = ref<HTMLElement | null>(null);

/**
 * 更多按钮引用
 * @type {Ref<HTMLElement | null>}
 */
const moreButtonRef = ref<HTMLElement | null>(null);

// ====================================
// 计算属性
// ====================================

/**
 * 是否有溢出的按钮需要显示在更多菜单中
 * @description 仅在初始化完成且可见按钮数少于总按钮数时返回 true
 * @type {ComputedRef<boolean>}
 */
const hasOverflowButtons = computed<boolean>(() => {
  return isInitialized.value && visibleCount.value < props.buttons.length;
});

/**
 * 溢出的按钮列表
 * @description 返回从 visibleCount 开始的所有按钮
 * @type {ComputedRef<ButtonConfig[]>}
 */
const overflowButtons = computed<ButtonConfig[]>(() => {
  return props.buttons.slice(visibleCount.value);
});

// ====================================
// 监听器
// ====================================

/**
 * 监听按钮数组变化
 * @description 按钮数组变化时，重新测量宽度并计算可见按钮数量
 */
watch(
  () => props.buttons,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      // 使用 nextTick 确保 DOM 更新后再测量
      setTimeout(() => {
        measureButtonWidths();
        calculateVisibleButtons();
      }, 0);
    }
  },
  { deep: true, immediate: true }
);

/**
 * 监听是否有溢出按钮
 * @description 有溢出按钮时，测量更多按钮的宽度
 */
watch(hasOverflowButtons, (newVal) => {
  if (newVal) {
    // 使用 nextTick 确保 DOM 更新后再测量
    setTimeout(() => {
      measureMoreButtonWidth();
    }, 0);
  }
});

// ====================================
// 生命周期钩子
// ====================================

/**
 * 组件挂载后初始化
 * @description 测量按钮宽度、计算可见按钮、设置观察器和监听器
 */
onMounted(() => {
  setTimeout(() => {
    measureButtonWidths();
    calculateVisibleButtons();
    setupResizeObserver();
    setupParentResizeObserver();
    setupClickOutside();
    isInitialized.value = true;
  }, 0);
});

/**
 * 组件卸载前清理
 * @description 断开观察器、移除事件监听器
 */
onBeforeUnmount(() => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect();
  }
  if (parentResizeObserver.value) {
    parentResizeObserver.value.disconnect();
  }
  removeClickOutside();
});

// ====================================
// 组件方法
// ====================================

/**
 * 设置按钮元素引用
 * @description 将按钮元素存储到引用数组中
 * @param {HTMLElement | null} el - 按钮元素
 * @param {number} index - 按钮索引
 */
const setButtonRef = (el: HTMLElement | null, index: number): void => {
  if (el) {
    buttonRefs.value[index] = el;
  }
};

/**
 * 设置自身容器尺寸观察器
 * @description 监听自身容器尺寸变化，重新计算可见按钮
 */
const setupResizeObserver = (): void => {
  if (typeof ResizeObserver !== 'undefined' && buttonGroupRef.value) {
    resizeObserver.value = new ResizeObserver(() => {
      setTimeout(() => {
        calculateVisibleButtons();
      }, 0);
    });
    resizeObserver.value.observe(buttonGroupRef.value);
  }
};

/**
 * 设置父容器尺寸观察器
 * @description 监听父容器尺寸变化，重新计算可见按钮
 */
const setupParentResizeObserver = (): void => {
  if (typeof ResizeObserver !== 'undefined' && props.parentContainerRef) {
    parentResizeObserver.value = new ResizeObserver(() => {
      setTimeout(() => {
        calculateVisibleButtons();
      }, 0);
    });
    parentResizeObserver.value.observe(props.parentContainerRef);
  }
};

/**
 * 设置点击外部关闭菜单
 * @description 监听全局点击事件，点击外部时关闭更多菜单
 */
const setupClickOutside = (): void => {
  document.addEventListener('click', handleClickOutside);
};

/**
 * 移除点击外部监听
 * @description 移除全局点击事件监听器
 */
const removeClickOutside = (): void => {
  document.removeEventListener('click', handleClickOutside);
};

/**
 * 处理点击外部事件
 * @description 点击更多菜单外部时，关闭菜单
 * @param {Event} event - 点击事件对象
 */
const handleClickOutside = (event: Event): void => {
  if (showMoreMenu.value && moreDropdownRef.value && !moreDropdownRef.value.contains(event.target as Node)) {
    showMoreMenu.value = false;
  }
};

/**
 * 测量所有按钮的宽度
 * @description 遍历所有按钮元素，测量并存储其宽度
 */
const measureButtonWidths = (): void => {
  buttonWidths.value = [];

  for (let i = 0; i < props.buttons.length; i++) {
    const btnEl = buttonRefs.value[i];
    if (btnEl) {
      const width = btnEl.offsetWidth;
      buttonWidths.value.push(width);
    }
  }

  if (moreButtonRef.value) {
    measureMoreButtonWidth();
  }
};

/**
 * 测量更多按钮的宽度
 * @description 测量更多按钮的实际宽度，如果太小则使用默认值
 */
const measureMoreButtonWidth = (): void => {
  if (moreButtonRef.value) {
    const width = moreButtonRef.value.offsetWidth;
    if (width > 10) {
      moreButtonWidth.value = width;
    } else {
      moreButtonWidth.value = 50;
    }
  }
};

/**
 * 计算可见按钮数量
 * @description 根据容器宽度和按钮宽度，计算可以显示多少个按钮
 */
const calculateVisibleButtons = (): void => {
  if (buttonWidths.value.length === 0) {
    visibleCount.value = props.buttons.length;
    return;
  }

  const container = props.parentContainerRef || buttonGroupRef.value;
  if (!container) return;

  const containerWidth = container.offsetWidth;
  const gap = 4;
  let totalWidth = 0;
  let visibleCountValue = props.buttons.length;

  for (let i = 0; i < props.buttons.length; i++) {
    const btnWidth = buttonWidths.value[i] || 80;

    if (i > 0) {
      totalWidth += gap;
    }

    const remainingButtons = props.buttons.length - i - 1;
    const needsMoreButton = remainingButtons > 0;
    const moreButtonWidthValue = needsMoreButton ? moreButtonWidth.value + gap : 0;

    if (totalWidth + btnWidth + moreButtonWidthValue > containerWidth) {
      visibleCountValue = i;
      break;
    }

    totalWidth += btnWidth;
  }

  if (visibleCountValue !== visibleCount.value) {
    visibleCount.value = visibleCountValue;
  }
};

/**
 * 判断按钮是否隐藏
 * @description 仅在初始化完成且索引大于等于可见数量时返回 true
 * @param {number} index - 按钮索引
 * @returns {boolean} 是否隐藏
 */
const isButtonHidden = (index: number): boolean => {
  return isInitialized.value && index >= visibleCount.value;
};

/**
 * 切换更多菜单显示状态
 * @description 切换更多菜单的显示/隐藏状态
 */
const toggleMoreMenu = (): void => {
  showMoreMenu.value = !showMoreMenu.value;
};

/**
 * 处理按钮点击事件
 * @description 执行按钮的 action 函数（如果有），并触发 button-click 事件
 * @param {ButtonConfig} btn - 被点击的按钮配置
 */
const handleButtonClick = (btn: ButtonConfig): void => {
  if (btn.action && typeof btn.action === 'function') {
    btn.action();
  }
  emit('button-click', btn);
};
</script>

<style lang="scss" scoped>
// ====================================
// 响应式按钮组组件样式
// ====================================

/**
 * 响应式按钮组容器
 * 使用 flex 布局，不换行
 */
.responsive-button-group {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: nowrap;
  overflow: visible;
}

/**
 * 可见按钮容器
 * 使用 flex 布局，不收缩
 */
.visible-buttons {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  min-width: 0;
}

/**
 * 隐藏的按钮
 * 不显示在页面上
 */
.btn.hidden {
  display: none;
}

/**
 * 更多按钮
 * 高层级，确保在其他元素之上
 */
.more-btn {
  z-index: 10;
}

/**
 * 更多下拉菜单容器
 * 相对定位，不收缩
 */
.more-dropdown {
  position: relative;
  flex-shrink: 0;
  z-index: 100;
}

/**
 * 更多菜单
 * 绝对定位，显示在更多按钮下方
 */
.more-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 4px;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md);
  z-index: 1000;
  min-width: 150px;
  max-height: 300px;
  overflow-y: auto;
}

/**
 * 更多菜单项
 * 支持悬停效果，不可选择文本
 */
.more-menu-item {
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--text-primary);
  white-space: nowrap;
  user-select: none;
  position: relative;
  z-index: 1001;

  /**
   * 悬停效果
   * 背景色和文字颜色变化
   */
  &:hover {
    background: var(--border-light);
    color: var(--accent);
  }

  /**
   * 第一个菜单项
   * 顶部圆角
   */
  &:first-child {
    border-radius: var(--radius-md) var(--radius-md) 0 0;
  }

  /**
   * 最后一个菜单项
   * 底部圆角
   */
  &:last-child {
    border-radius: 0 0 var(--radius-md) var(--radius-md);
  }
}

/**
 * 深色主题样式
 */
.dark {
  /**
   * 更多菜单深色主题
   */
  .more-menu {
    background: var(--bg-code);
    border-color: var(--border-dark);
  }

  /**
   * 更多菜单项深色主题
   */
  .more-menu-item {
    color: var(--text-secondary);

    &:hover {
      background: var(--border-dark);
    }
  }
}
</style>
