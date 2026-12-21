// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

import type { UiSettings, ModelValue } from '../types';

/**
 * 当前最新的 schema 版本号
 * 每次新增迁移时递增此值
 */
const LATEST_SCHEMA_VERSION = 1;

/**
 * UI 设置默认值
 * 用于 SettingsPanel 组件的内部状态管理
 * 不包含 Infinity 值，使用 deepInfinity 和 collapsedNodeLengthInfinity 标识
 */
const DEFAULT_UI_SETTINGS: UiSettings = {
  indent: 2,
  showLine: true,
  showLineNumber: true,
  showIcon: true,
  showDoubleQuotes: true,
  showLength: true,
  clickableLinks: true,
  deep: 3,
  deepInfinity: false,
  collapsedNodeLength: 100,
  collapsedNodeLengthInfinity: true,
  collapsedOnClickBrackets: true,
  virtual: true,
  height: 600,
  itemHeight: 20,
  dynamicHeight: true,
  smartHeight: 400,
  theme: 'light',
  editable: false,
  editableTrigger: 'custom',
  autoUnescape: true,
  defaultMode: 'standard',
  _schemaVersion: LATEST_SCHEMA_VERSION
};

/**
 * 模型值默认值
 * 用于 JsonFormatApp 组件和 vue-json-pretty 组件
 * 包含 Infinity 值用于表示无限
 */
const DEFAULT_MODEL_VALUE: ModelValue = {
  indent: 2,
  showLine: true,
  showLineNumber: true,
  showIcon: true,
  showDoubleQuotes: true,
  showLength: true,
  clickableLinks: true,
  deep: Infinity,
  collapsedNodeLength: Infinity,
  collapsedOnClickBrackets: true,
  virtual: true,
  height: 600,
  itemHeight: 20,
  dynamicHeight: true,
  smartHeight: 400,
  theme: 'light',
  editable: false,
  editableTrigger: 'custom',
  autoUnescape: true,
  defaultMode: 'standard'
};

/**
 * 将 UI 设置转换为模型值
 * @param {Partial<UiSettings>} uiSettings - UI 设置对象（不包含 Infinity）
 * @returns {ModelValue} 模型值对象（包含 Infinity）
 */
export function uiSettingsToModelValue(uiSettings: Partial<UiSettings>): ModelValue {
  return {
    indent: uiSettings.indent ?? DEFAULT_UI_SETTINGS.indent,
    showLine: uiSettings.showLine ?? DEFAULT_UI_SETTINGS.showLine,
    showLineNumber: uiSettings.showLineNumber ?? DEFAULT_UI_SETTINGS.showLineNumber,
    showIcon: uiSettings.showIcon ?? DEFAULT_UI_SETTINGS.showIcon,
    showDoubleQuotes: uiSettings.showDoubleQuotes ?? DEFAULT_UI_SETTINGS.showDoubleQuotes,
    showLength: uiSettings.showLength ?? DEFAULT_UI_SETTINGS.showLength,
    clickableLinks: uiSettings.clickableLinks ?? DEFAULT_UI_SETTINGS.clickableLinks,
    deep: uiSettings.deepInfinity ? Infinity : (uiSettings.deep ?? DEFAULT_UI_SETTINGS.deep),
    collapsedNodeLength: uiSettings.collapsedNodeLengthInfinity ? Infinity : (uiSettings.collapsedNodeLength ?? DEFAULT_UI_SETTINGS.collapsedNodeLength),
    collapsedOnClickBrackets: uiSettings.collapsedOnClickBrackets ?? DEFAULT_UI_SETTINGS.collapsedOnClickBrackets,
    virtual: uiSettings.virtual ?? DEFAULT_UI_SETTINGS.virtual,
    height: uiSettings.height ?? DEFAULT_UI_SETTINGS.height,
    itemHeight: uiSettings.itemHeight ?? DEFAULT_UI_SETTINGS.itemHeight,
    dynamicHeight: uiSettings.dynamicHeight ?? DEFAULT_UI_SETTINGS.dynamicHeight,
    smartHeight: uiSettings.smartHeight ?? DEFAULT_UI_SETTINGS.smartHeight,
    theme: uiSettings.theme ?? DEFAULT_UI_SETTINGS.theme,
    editable: uiSettings.editable ?? DEFAULT_UI_SETTINGS.editable,
    editableTrigger: uiSettings.editableTrigger ?? DEFAULT_UI_SETTINGS.editableTrigger,
    autoUnescape: uiSettings.autoUnescape ?? DEFAULT_UI_SETTINGS.autoUnescape,
    defaultMode: uiSettings.defaultMode ?? DEFAULT_UI_SETTINGS.defaultMode
  };
}

/**
 * 将模型值转换为 UI 设置
 * @param {Partial<ModelValue>} modelValue - 模型值对象（可能包含 Infinity）
 * @returns {UiSettings} UI 设置对象（不包含 Infinity）
 */
export function modelValueToUiSettings(modelValue: Partial<ModelValue>): UiSettings {
  return {
    indent: modelValue.indent ?? DEFAULT_MODEL_VALUE.indent,
    showLine: modelValue.showLine ?? DEFAULT_MODEL_VALUE.showLine,
    showLineNumber: modelValue.showLineNumber ?? DEFAULT_MODEL_VALUE.showLineNumber,
    showIcon: modelValue.showIcon ?? DEFAULT_MODEL_VALUE.showIcon,
    showDoubleQuotes: modelValue.showDoubleQuotes ?? DEFAULT_MODEL_VALUE.showDoubleQuotes,
    showLength: modelValue.showLength ?? DEFAULT_MODEL_VALUE.showLength,
    clickableLinks: modelValue.clickableLinks ?? DEFAULT_MODEL_VALUE.clickableLinks,
    deep: modelValue.deep === Infinity ? DEFAULT_UI_SETTINGS.deep : (modelValue.deep ?? DEFAULT_MODEL_VALUE.deep),
    deepInfinity: modelValue.deep === Infinity,
    collapsedNodeLength: modelValue.collapsedNodeLength === Infinity ? DEFAULT_UI_SETTINGS.collapsedNodeLength : (modelValue.collapsedNodeLength ?? DEFAULT_MODEL_VALUE.collapsedNodeLength),
    collapsedNodeLengthInfinity: modelValue.collapsedNodeLength === Infinity,
    collapsedOnClickBrackets: modelValue.collapsedOnClickBrackets ?? DEFAULT_MODEL_VALUE.collapsedOnClickBrackets,
    virtual: modelValue.virtual ?? DEFAULT_MODEL_VALUE.virtual,
    height: modelValue.height ?? DEFAULT_MODEL_VALUE.height,
    itemHeight: modelValue.itemHeight ?? DEFAULT_MODEL_VALUE.itemHeight,
    dynamicHeight: modelValue.dynamicHeight ?? DEFAULT_MODEL_VALUE.dynamicHeight,
    smartHeight: modelValue.smartHeight ?? DEFAULT_MODEL_VALUE.smartHeight,
    theme: modelValue.theme ?? DEFAULT_MODEL_VALUE.theme,
    editable: modelValue.editable ?? DEFAULT_MODEL_VALUE.editable,
    editableTrigger: modelValue.editableTrigger ?? DEFAULT_MODEL_VALUE.editableTrigger,
    autoUnescape: modelValue.autoUnescape ?? DEFAULT_MODEL_VALUE.autoUnescape,
    defaultMode: modelValue.defaultMode ?? DEFAULT_MODEL_VALUE.defaultMode,
    _schemaVersion: LATEST_SCHEMA_VERSION
  };
}

/**
 * 获取 UI 设置默认值
 * @returns {UiSettings} UI 设置默认值的副本
 */
export function getDefaultUiSettings(): UiSettings {
  return { ...DEFAULT_UI_SETTINGS };
}

/**
 * 获取模型值默认值
 * @returns {ModelValue} 模型值默认值的副本
 */
export function getDefaultModelValue(): ModelValue {
  return { ...DEFAULT_MODEL_VALUE };
}

/**
 * 迁移函数定义
 * version: 目标版本号（从 version-1 迁移到 version）
 * description: 迁移描述
 * migrate: 迁移函数，接收 settings 对象，直接修改
 */
interface Migration {
  version: number;
  description: string;
  migrate: (settings: Partial<UiSettings>) => void;
}

/**
 * 迁移函数链
 * 按版本号顺序定义，每次新增迁移时在此追加
 */
const migrations: Migration[] = [
  {
    version: 1,
    description: 'editableTrigger 废弃 click/dblclick，统一为 custom',
    migrate: (settings) => {
      if (settings.editableTrigger !== 'custom') {
        settings.editableTrigger = 'custom';
      }
    },
  },
];

/**
 * 执行数据迁移
 * 先补全缺失字段的默认值，再按版本号顺序执行所有未应用的迁移
 * 老用户无 _schemaVersion 字段时视为版本 0，会执行所有迁移
 * @param settings - 从存储中加载的设置（可能缺少字段或包含废弃值）
 * @returns 迁移后的完整 UiSettings 对象
 */
export function migrateSettings(settings: Partial<UiSettings>): UiSettings {
  const currentVersion = settings._schemaVersion ?? 0;
  const defaults = getDefaultUiSettings();
  const result = { ...defaults, ...settings } as UiSettings;

  for (const migration of migrations) {
    if (currentVersion < migration.version) {
      migration.migrate(result);
    }
  }

  result._schemaVersion = LATEST_SCHEMA_VERSION;
  return result;
}
