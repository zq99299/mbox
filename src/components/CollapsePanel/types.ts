// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * CollapsePanel 组件类型定义
 *
 * 包含 CollapsePanel 和 CollapseGroup 的 Props、Emits、Slot 类型，
 * 以及 Group 向 Panel 注入状态的 Inject 接口。
 */
import type { Ref } from 'vue';

/** CollapsePanel #header 插槽的 props */
export interface CollapsePanelSlotProps {
  /** 当前面板是否展开 */
  open: boolean;
  /** 切换展开/折叠的方法 */
  toggle: () => void;
}

/** CollapsePanel #default 插槽的 props */
export interface CollapsePanelContentSlotProps {
  /** 当前面板是否展开 */
  open: boolean;
}

/** CollapsePanel 组件 Props 接口 */
export interface CollapsePanelProps {
  /** 受控模式下的展开状态，配合 v-model:open 使用 */
  open?: boolean;
  /** 非受控模式下的默认展开状态 */
  defaultOpen?: boolean;
  /** 在 CollapseGroup 中的唯一标识 */
  value?: string;
  /** 是否禁用折叠交互 */
  disabled?: boolean;
  /** 面板根元素的 id 属性 */
  id?: string;
  /** 是否启用展开折叠动画 */
  animated?: boolean;
}

/** CollapsePanel 组件 Emits 接口 */
export interface CollapsePanelEmits {
  'update:open': [value: boolean];
}

/** CollapseGroup 展开模式 */
export type CollapseGroupType = 'single' | 'multiple';

/** CollapseGroup 组件 Props 接口 */
export interface CollapseGroupProps {
  /** 受控模式下的展开面板 value 列表，配合 v-model 使用 */
  modelValue?: string[];
  /** 非受控模式下的默认展开面板 value 列表 */
  defaultValue?: string[];
  /** 展开模式：multiple 允许多个同时展开，single 同一时间只能展开一个 */
  type?: CollapseGroupType;
  /** single 模式下是否允许全部折叠 */
  collapsible?: boolean;
  /** 是否禁用所有子面板的交互 */
  disabled?: boolean;
}

/** CollapseGroup 组件 Emits 接口 */
export interface CollapseGroupEmits {
  'update:modelValue': [value: string[]];
}

/** CollapseGroup provide/inject 的 Symbol Key */
export const COLLAPSE_GROUP_KEY = Symbol('collapse-group');

/** CollapseGroup 向子 CollapsePanel 注入的上下文接口 */
export interface CollapseGroupInject {
  /** 展开模式 */
  type: CollapseGroupType;
  /** single 模式下是否允许全部折叠 */
  collapsible: boolean;
  /** 是否禁用所有子面板 */
  disabled: boolean;
  /** 当前展开的面板 value 列表 */
  openItems: Ref<string[]>;
  /** 切换指定面板的展开/折叠状态 */
  toggleItem: (value: string) => void;
}
