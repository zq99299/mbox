<template>
  <div 
    ref="wrapperRef"
    class="tooltip-wrapper"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <!-- 包裹模式：使用 default slot -->
    <slot v-if="$slots.default" />
    <!-- 图标模式：使用 icon prop、#icon slot 或默认 SVG 小问号 -->
    <span v-else class="tooltip-icon">
      <slot name="icon">
        <template v-if="icon">{{ icon }}</template>
        <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      </slot>
    </span>
    <Teleport to="body">
      <div
        v-show="isVisible"
        ref="tooltipRef"
        class="app-tooltip-content"
        :class="[
          `tooltip-${computedPlacement}`,
          contentClass
        ]"
        :style="mergedContentStyle"
      >
        <slot name="content">
          {{ content }}
        </slot>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount, nextTick } from 'vue';
import type { TooltipProps } from './types';

/**
 * Tooltip 提示组件
 * 
 * 支持两种模式：
 * - 包裹模式：用 Tooltip 包裹触发元素
 * - 图标模式：通过 icon prop 或 #icon slot 渲染图标触发器
 * 
 * 使用 Teleport 渲染到 body 层级，避免被父容器 overflow:hidden 裁剪
 * 支持视口边界检测，自动翻转方向
 * 支持箭头气泡效果
 * 
 * @component
 */
defineOptions({
  name: 'AppTooltip'
});

const props = withDefaults(defineProps<TooltipProps>(), {
  placement: 'top',
  delay: 200,
});

const emit = defineEmits<{
  (e: 'show'): void;
  (e: 'hide'): void;
}>();

/**
 * 触发元素引用
 */
const wrapperRef = ref<HTMLElement | null>(null);

/**
 * 提示框元素引用
 */
const tooltipRef = ref<HTMLElement | null>(null);

/**
 * 是否显示提示
 */
const isVisible = ref<boolean>(false);

/**
 * 延迟显示定时器
 */
let showTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 计算后的实际方向（可能因边界检测而翻转）
 */
const computedPlacement = ref(props.placement);

/**
 * 提示框定位样式
 */
const tooltipStyle = ref<Record<string, string>>({});

const arrowOffsetX = ref<string>('50%');
const arrowOffsetY = ref<string>('50%');

/**
 * 合并后的内容样式
 */
const mergedContentStyle = computed(() => ({
  ...tooltipStyle.value,
  ...(props.contentStyle || {}),
  '--arrow-offset-x': arrowOffsetX.value,
  '--arrow-offset-y': arrowOffsetY.value,
}));

/**
 * 计算提示框位置
 * 支持视口边界检测，自动翻转方向和偏移
 */
const updatePosition = async (): Promise<void> => {
  if (!wrapperRef.value) return;

  const rect = wrapperRef.value.getBoundingClientRect();
  const gap = 10;
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;

  // 先用 visibility:hidden 显示以获取尺寸
  tooltipStyle.value = {
    position: 'fixed',
    top: '0',
    left: '0',
    visibility: 'hidden',
  };
  isVisible.value = true;
  await nextTick();

  const tw = tooltipRef.value?.offsetWidth || 0;
  const th = tooltipRef.value?.offsetHeight || 0;

  // 确定最终方向
  let placement = props.placement;
  if (placement === 'top' && rect.top - gap - th < 0) placement = 'bottom';
  if (placement === 'bottom' && rect.bottom + gap + th > viewportH) placement = 'top';
  if (placement === 'left' && rect.left - gap - tw < 0) placement = 'right';
  if (placement === 'right' && rect.right + gap + tw > viewportW) placement = 'left';

  computedPlacement.value = placement;

  let top = 0;
  let left = 0;
  let transformX = '';
  let transformY = '';

  switch (placement) {
    case 'top':
      top = rect.top - gap;
      left = rect.left + rect.width / 2;
      transformX = 'translate(-50%, 0)';
      transformY = 'translate(0, -100%)';
      break;
    case 'bottom':
      top = rect.bottom + gap;
      left = rect.left + rect.width / 2;
      transformX = 'translate(-50%, 0)';
      transformY = 'translate(0, 0)';
      break;
    case 'left':
      top = rect.top + rect.height / 2;
      left = rect.left - gap;
      transformX = 'translate(-100%, 0)';
      transformY = 'translate(0, -50%)';
      break;
    case 'right':
      top = rect.top + rect.height / 2;
      left = rect.right + gap;
      transformX = 'translate(0, 0)';
      transformY = 'translate(0, -50%)';
      break;
  }

  // 水平边界修正
  if (placement === 'top' || placement === 'bottom') {
    const triggerCenterX = rect.left + rect.width / 2;
    const leftEdge = left - tw / 2;
    const rightEdge = left + tw / 2;
    if (leftEdge < 4) {
      left = 4 + tw / 2;
    } else if (rightEdge > viewportW - 4) {
      left = viewportW - 4 - tw / 2;
    }
    const tooltipLeft = left - tw / 2;
    const offsetPx = triggerCenterX - tooltipLeft;
    arrowOffsetX.value = `${Math.max(12, Math.min(tw - 12, offsetPx))}px`;
    arrowOffsetY.value = '50%';
  }

  // 垂直边界修正
  if (placement === 'left' || placement === 'right') {
    const triggerCenterY = rect.top + rect.height / 2;
    const topEdge = top - th / 2;
    const bottomEdge = top + th / 2;
    if (topEdge < 4) {
      top = 4 + th / 2;
    } else if (bottomEdge > viewportH - 4) {
      top = viewportH - 4 - th / 2;
    }
    const tooltipTop = top - th / 2;
    const offsetPx = triggerCenterY - tooltipTop;
    arrowOffsetX.value = '50%';
    arrowOffsetY.value = `${Math.max(12, Math.min(th - 12, offsetPx))}px`;
  }

  // 设置最终位置并显示
  tooltipStyle.value = {
    position: 'fixed',
    top: '0',
    left: '0',
    transform: `translate(${left}px, ${top}px) ${transformX} ${transformY}`,
  };

  emit('show');
};

/**
 * 鼠标进入，延迟显示
 */
const handleMouseEnter = (): void => {
  showTimer = setTimeout(async () => {
    await updatePosition();
  }, props.delay);
};

/**
 * 鼠标离开，立即隐藏
 */
const handleMouseLeave = (): void => {
  if (showTimer) {
    clearTimeout(showTimer);
    showTimer = null;
  }
  isVisible.value = false;
  emit('hide');
};

onBeforeUnmount(() => {
  if (showTimer) {
    clearTimeout(showTimer);
  }
});
</script>

<style lang="scss">
.app-tooltip-content {
  z-index: 10000;
  padding: 6px 12px;
  font-size: 12px;
  line-height: 1.5;
  white-space: nowrap;
  color: var(--text-primary);
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  pointer-events: none;
  animation: tooltip-fade-in 0.15s ease-out;

  // 箭头气泡效果
  &::after {
    content: '';
    position: absolute;
    border: 5px solid transparent;
  }

  // top 方向：箭头在底部朝下
  &.tooltip-top::after {
    bottom: -10px;
    left: var(--arrow-offset-x, 50%);
    transform: translateX(-50%);
    border-top-color: var(--bg-card);
  }

  // bottom 方向：箭头在顶部朝上
  &.tooltip-bottom::after {
    top: -10px;
    left: var(--arrow-offset-x, 50%);
    transform: translateX(-50%);
    border-bottom-color: var(--bg-card);
  }

  // left 方向：箭头在右侧朝右
  &.tooltip-left::after {
    right: -10px;
    top: var(--arrow-offset-y, 50%);
    transform: translateY(-50%);
    border-left-color: var(--bg-card);
  }

  // right 方向：箭头在左侧朝左
  &.tooltip-right::after {
    left: -10px;
    top: var(--arrow-offset-y, 50%);
    transform: translateY(-50%);
    border-right-color: var(--bg-card);
  }
}

.tooltip-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  opacity: 0.5;
  cursor: help;
  transition: opacity 0.2s;
  vertical-align: -2px;

  &:hover {
    opacity: 0.9;
  }
}

@keyframes tooltip-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>
