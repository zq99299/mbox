// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Tooltip 单例管理器
 *
 * 全局只创建 1 个 .app-tooltip-content DOM 元素，所有 Tooltip 实例共享。
 * 触发 hover 时将内容写入共享元素并定位到触发元素旁边，离开时隐藏。
 * 这是 Element Plus、Ant Design Vue 等主流 UI 库的做法，0 闲置 DOM。
 *
 * @module tooltipManager
 */

import { nextTick } from 'vue';
import type { TooltipPlacement } from './types';

/**
 * show 方法的配置选项
 */
interface ShowOptions {
  /** 提示内容（纯文本） */
  content?: string;
  /** 提示方向，默认 top */
  placement?: TooltipPlacement;
  /** 提示框自定义 class */
  contentClass?: string;
  /** 提示框自定义 style */
  contentStyle?: Record<string, string>;
  /** 延迟显示时间（ms），默认 200 */
  delay?: number;
}

/** 全局共享的提示框 DOM 元素（懒创建） */
let tooltipEl: HTMLElement | null = null;

/** 延迟显示定时器 */
let showTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 获取全局共享的提示框 DOM 元素
 * 首次调用时懒创建并挂载到 body，后续调用直接返回缓存
 * @returns 提示框 DOM 元素
 */
function getTooltipEl(): HTMLElement {
  if (!tooltipEl) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'app-tooltip-content';
    tooltipEl.style.position = 'fixed';
    tooltipEl.style.top = '0';
    tooltipEl.style.left = '0';
    tooltipEl.style.display = 'none';
    document.body.appendChild(tooltipEl);
  }
  return tooltipEl;
}

/**
 * 显示提示框
 * 清除之前的定时器，延迟后将内容写入共享元素并定位
 *
 * @param triggerEl - 触发元素，用于计算提示框定位
 * @param options - 显示配置
 */
function show(triggerEl: HTMLElement, options: ShowOptions): void {
  if (showTimer) {
    clearTimeout(showTimer);
    showTimer = null;
  }

  const delay = options.delay ?? 200;

  showTimer = setTimeout(async () => {
    await updatePosition(triggerEl, options);
  }, delay);
}

/**
 * 隐藏提示框
 * 清除定时器并将共享元素设为不可见
 */
function hide(): void {
  if (showTimer) {
    clearTimeout(showTimer);
    showTimer = null;
  }
  const el = getTooltipEl();
  el.style.display = 'none';
}

/**
 * 计算提示框位置并显示
 * 支持视口边界检测，自动翻转方向和偏移
 *
 * @param triggerEl - 触发元素
 * @param options - 显示配置
 */
async function updatePosition(triggerEl: HTMLElement, options: ShowOptions): Promise<void> {
  const el = getTooltipEl();
  const rect = triggerEl.getBoundingClientRect();
  const gap = 10;
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const placement = options.placement ?? 'top';

  // 写入内容并重置样式
  el.textContent = options.content ?? '';
  el.className = 'app-tooltip-content';
  if (options.contentClass) {
    el.classList.add(options.contentClass);
  }

  // 应用自定义样式（必须在获取尺寸之前，否则定位计算会基于错误的尺寸）
  if (options.contentStyle) {
    Object.entries(options.contentStyle).forEach(([key, value]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (el.style as any)[key] = value;
    });
  }

  // 先用 visibility:hidden 显示以获取尺寸
  el.style.display = 'block';
  el.style.visibility = 'hidden';
  el.style.transform = '';

  await nextTick();

  const tw = el.offsetWidth || 0;
  const th = el.offsetHeight || 0;

  // 视口边界检测：空间不足时自动翻转方向
  let finalPlacement = placement;
  if (finalPlacement === 'top' && rect.top - gap - th < 0) finalPlacement = 'bottom';
  if (finalPlacement === 'bottom' && rect.bottom + gap + th > viewportH) finalPlacement = 'top';
  if (finalPlacement === 'left' && rect.left - gap - tw < 0) finalPlacement = 'right';
  if (finalPlacement === 'right' && rect.right + gap + tw > viewportW) finalPlacement = 'left';

  el.classList.add(`tooltip-${finalPlacement}`);

  // 根据方向计算基础定位
  let top = 0;
  let left = 0;
  let transformX = '';
  let transformY = '';

  switch (finalPlacement) {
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

  // 箭头偏移量（用于 CSS 自定义属性）
  let arrowOffsetX = '50%';
  let arrowOffsetY = '50%';

  // 水平边界修正（top/bottom 方向）
  if (finalPlacement === 'top' || finalPlacement === 'bottom') {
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
    arrowOffsetX = `${Math.max(12, Math.min(tw - 12, offsetPx))}px`;
  }

  // 垂直边界修正（left/right 方向）
  if (finalPlacement === 'left' || finalPlacement === 'right') {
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
    arrowOffsetY = `${Math.max(12, Math.min(th - 12, offsetPx))}px`;
  }

  // 设置最终位置并显示
  el.style.visibility = 'visible';
  el.style.transform = `translate(${left}px, ${top}px) ${transformX} ${transformY}`;
  el.style.setProperty('--arrow-offset-x', arrowOffsetX);
  el.style.setProperty('--arrow-offset-y', arrowOffsetY);
}

export const tooltipManager = { show, hide };
