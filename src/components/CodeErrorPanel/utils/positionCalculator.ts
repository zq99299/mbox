// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 位置计算工具函数
 *
 * 根据预设位置计算面板的实际坐标
 *
 * @module components/CodeErrorPanel/utils/positionCalculator
 */

import type { PanelPosition, PanelPositionPreset } from '../types';

/**
 * 计算面板位置
 * @param preset - 位置预设
 * @param panelWidth - 面板宽度
 * @param panelHeight - 面板高度
 * @param margin - 边距
 * @returns 计算后的位置坐标
 */
export function calculatePanelPosition(
  preset: PanelPositionPreset,
  panelWidth: number = 480,
  panelHeight: number = 300,
  margin: number = 20
): PanelPosition {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  const positions: Record<PanelPositionPreset, PanelPosition> = {
    'top-left': { x: margin, y: margin },
    'top-right': { x: viewportWidth - panelWidth - margin, y: margin },
    'bottom-left': { x: margin, y: viewportHeight - panelHeight - margin },
    'bottom-right': {
      x: viewportWidth - panelWidth - margin,
      y: viewportHeight - panelHeight - margin,
    },
    center: {
      x: (viewportWidth - panelWidth) / 2,
      y: (viewportHeight - panelHeight) / 2,
    },
  };

  return positions[preset];
}

/**
 * 判断是否为位置预设
 * @param position - 位置配置
 * @returns 是否为预设位置
 */
export function isPositionPreset(
  position: unknown
): position is PanelPositionPreset {
  const presets: readonly string[] = [
    'top-left',
    'top-right',
    'bottom-left',
    'bottom-right',
    'center',
  ];
  return typeof position === 'string' && presets.includes(position);
}
