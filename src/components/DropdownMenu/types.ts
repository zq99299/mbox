// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 下拉菜单项配置
 */
export interface DropdownMenuItem {
  /** 菜单项唯一标识 */
  id?: string;
  /** 显示图标 */
  icon?: string;
  /** 显示文本 */
  label: string;
  /** 鼠标悬停提示 */
  title?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否为分隔线 */
  divider?: boolean;
  /** 是否为危险操作样式 */
  danger?: boolean;
  /** 是否可见，默认 true */
  visible?: boolean;
  /** 点击回调函数 */
  action?: () => void;
}

/**
 * 下拉菜单触发方式
 */
export type TriggerType = 'click' | 'hover';

/**
 * 触发方式常量
 */
export const TRIGGER_TYPE = {
  CLICK: 'click',
  HOVER: 'hover'
} as const;

/**
 * 下拉菜单组件属性
 */
export interface DropdownMenuProps {
  /** 显示图标 */
  icon?: string;
  /** 显示文本 */
  label?: string;
  /** 鼠标悬停提示 */
  title?: string;
  /** 菜单项列表 */
  items: DropdownMenuItem[];
  /** 触发方式，默认 click */
  trigger?: TriggerType;
}
