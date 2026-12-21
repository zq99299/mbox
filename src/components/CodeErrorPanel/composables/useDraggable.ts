// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 拖动逻辑 Composable
 *
 * 提供元素拖动功能，支持边界限制
 *
 * @module components/CodeErrorPanel/composables/useDraggable
 */

import { ref, onMounted, onUnmounted, type Ref } from 'vue';
import type { PanelPosition } from '../types';

/**
 * useDraggable 选项
 */
export interface UseDraggableOptions {
  /**
   * 初始位置
   */
  initialPosition?: PanelPosition;
  /**
   * 是否限制在可视区域内
   * @default true
   */
  constrainToViewport?: boolean;
  /**
   * 边界边距（像素）
   * @default 20
   */
  margin?: number;
}

/**
 * 拖动逻辑 Composable
 * @param elementRef - 要拖动的元素引用
 * @param options - 配置选项
 * @returns 拖动相关的状态和方法
 */
export function useDraggable(
  elementRef: Ref<HTMLElement | null>,
  options: UseDraggableOptions = {}
) {
  const {
    initialPosition,
    constrainToViewport = true,
    margin = 20,
  } = options;

  // ====================================
  // 响应式状态
  // ====================================

  /**
   * 当前位置
   */
  const position = ref<PanelPosition>(
    initialPosition || { x: 20, y: Math.max(20, window.innerHeight - 400) }
  );

  /**
   * 是否正在拖动
   */
  const isDragging = ref(false);

  /**
   * 拖动开始时的鼠标位置
   */
  const dragStartMouse = ref<PanelPosition>({ x: 0, y: 0 });

  /**
   * 拖动开始时的元素位置
   */
  const dragStartPosition = ref<PanelPosition>({ x: 0, y: 0 });

  // ====================================
  // 工具方法
  // ====================================

  /**
   * 限制位置在可视区域内
   * @param pos - 原始位置
   * @returns 限制后的位置
   */
  const constrainPosition = (pos: PanelPosition): PanelPosition => {
    if (!constrainToViewport || !elementRef.value) {
      return pos;
    }

    const rect = elementRef.value.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - margin;
    const maxY = window.innerHeight - rect.height - margin;

    return {
      x: Math.max(margin, Math.min(pos.x, maxX)),
      y: Math.max(margin, Math.min(pos.y, maxY)),
    };
  };

  // ====================================
  // 事件处理方法
  // ====================================

  /**
   * 处理鼠标按下
   * @param event - 鼠标事件
   */
  const handleMouseDown = (event: MouseEvent): void => {
    // 只响应左键
    if (event.button !== 0) return;

    isDragging.value = true;
    dragStartMouse.value = { x: event.clientX, y: event.clientY };
    dragStartPosition.value = { ...position.value };

    // 防止文本选择
    event.preventDefault();
  };

  /**
   * 处理鼠标移动
   * @param event - 鼠标事件
   */
  const handleMouseMove = (event: MouseEvent): void => {
    if (!isDragging.value) return;

    const deltaX = event.clientX - dragStartMouse.value.x;
    const deltaY = event.clientY - dragStartMouse.value.y;

    const newPosition = {
      x: dragStartPosition.value.x + deltaX,
      y: dragStartPosition.value.y + deltaY,
    };

    position.value = constrainPosition(newPosition);
  };

  /**
   * 处理鼠标释放
   */
  const handleMouseUp = (): void => {
    isDragging.value = false;
  };

  // ====================================
  // 生命周期
  // ====================================

  onMounted(() => {
    // 添加全局事件监听
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  });

  onUnmounted(() => {
    // 移除全局事件监听
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  });

  // ====================================
  // 返回值
  // ====================================

  return {
    /**
     * 当前位置
     */
    position,
    /**
     * 是否正在拖动
     */
    isDragging,
    /**
     * 开始拖动（绑定到标题栏）
     */
    startDrag: handleMouseDown,
    /**
     * 更新位置
     * @param newPosition
     */
    updatePosition: (newPosition: PanelPosition) => {
      position.value = constrainPosition(newPosition);
    },
  };
}
