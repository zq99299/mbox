// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * CodeDiff Store
 *
 * 管理 CodeDiff 工具的用户偏好设置
 * 只在当前页面内持久化，不需要跨页面共享
 *
 * @module stores/codeDiffStore
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type * as monaco from 'monaco-editor';
import { createChromeStorageAdapter } from './adapters/chromeStorageAdapter';

/**
 * 语言配置接口
 */
export interface LanguageConfig {
  /**
   * 语言 ID（用于格式化）
   */
  id: string;
  /**
   * 语言显示名称
   */
  name: string;
  /**
   * Monaco 使用的语言（用于语法高亮）
   */
  monacoLanguage: string;
  /**
   * 是否为专用 Worker（提供完整功能）
   */
  isDedicatedWorker: boolean;
  /**
   * 是否支持格式化
   */
  supportsFormatting: boolean;
}

/**
 * 语言类型（支持所有 Monaco Editor 语言）
 */
export type LanguageType = string;

/**
 * 输出格式类型
 */
export type OutputFormatType = 'side-by-side' | 'line-by-line';

/**
 * 编辑器配置接口
 */
export interface CodeDiffEditorSettings {
  /**
   * 字体大小
   */
  fontSize: number;
  /**
   * 行号显示模式
   */
  lineNumbers: 'on' | 'off' | 'relative';
  /**
   * 是否启用自动换行
   */
  wordWrap: boolean;
  /**
   * 是否显示小地图
   */
  minimap: boolean;
  /**
   * 是否显示差异指示器
   */
  renderIndicators: boolean;
  /**
   * 是否启用代码折叠
   */
  folding: boolean;
  /**
   * Tab 大小
   */
  tabSize: number;
  /**
   * 是否自动闭合括号
   */
  autoClosingBrackets: boolean;
  /**
   * 是否启用快速建议
   */
  quickSuggestions: boolean;
  /**
   * 是否并排显示
   */
  renderSideBySide: boolean;
  /**
   * 是否折叠未改变区域
   */
  hideUnchangedRegions: boolean;
  /**
   * 是否显示差异概览
   */
  renderOverviewRuler: boolean;
  /**
   * 是否允许调整宽度
   */
  enableSplitViewResizing: boolean;
  /**
   * 是否启用平滑滚动
   */
  smoothScrolling: boolean;
  /**
   * 是否允许滚动到最后一行之后
   */
  scrollBeyondLastLine: boolean;
}

/**
 * 支持的语言列表
 *
 * 分为三组：
 * 1. 专用 Worker（isDedicatedWorker: true）：提供完整功能（智能提示、错误检查、自动补全）
 * 2. Prettier 支持格式化（supportsFormatting: true）：使用 Prettier 格式化
 * 3. sql-formatter 支持（supportsFormatting: true）：使用 sql-formatter 格式化
 * 4. 其他语言：使用通用 Worker，仅提供基础语法高亮
 *
 * Monaco Editor 支持 70+ 种语言，这里列出所有支持的语言
 */
const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  // ========================================
  // 专用 Worker 语言（提供完整功能）
  // ========================================
  { id: 'json', name: 'JSON', monacoLanguage: 'json', isDedicatedWorker: true, supportsFormatting: true },
  { id: 'javascript', name: 'JavaScript', monacoLanguage: 'javascript', isDedicatedWorker: true, supportsFormatting: true },
  { id: 'typescript', name: 'TypeScript', monacoLanguage: 'typescript', isDedicatedWorker: true, supportsFormatting: true },
  { id: 'css', name: 'CSS', monacoLanguage: 'css', isDedicatedWorker: true, supportsFormatting: true },
  { id: 'html', name: 'HTML', monacoLanguage: 'html', isDedicatedWorker: true, supportsFormatting: true },

  // ========================================
  // Prettier 支持（使用通用 Worker）
  // ========================================
  { id: 'scss', name: 'SCSS', monacoLanguage: 'scss', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'less', name: 'Less', monacoLanguage: 'less', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'yaml', name: 'YAML', monacoLanguage: 'yaml', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'markdown', name: 'Markdown', monacoLanguage: 'markdown', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'mdx', name: 'MDX', monacoLanguage: 'mdx', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'vue', name: 'Vue', monacoLanguage: 'vue', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'graphql', name: 'GraphQL', monacoLanguage: 'graphql', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'json5', name: 'JSON5', monacoLanguage: 'json5', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'jsonc', name: 'JSON with Comments', monacoLanguage: 'jsonc', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'angular', name: 'Angular', monacoLanguage: 'html', isDedicatedWorker: false, supportsFormatting: true },

  // ========================================
  // sql-formatter 支持（Monaco 使用 sql 语法高亮）
  // ========================================
  { id: 'sql', name: 'SQL', monacoLanguage: 'sql', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'mysql', name: 'MySQL', monacoLanguage: 'sql', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'pgsql', name: 'PostgreSQL', monacoLanguage: 'sql', isDedicatedWorker: false, supportsFormatting: true },
  { id: 'redshift', name: 'Redshift', monacoLanguage: 'sql', isDedicatedWorker: false, supportsFormatting: true },

  // ========================================
  // 不支持格式化
  // ========================================
  { id: 'python', name: 'Python', monacoLanguage: 'python', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'java', name: 'Java', monacoLanguage: 'java', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'xml', name: 'XML', monacoLanguage: 'xml', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'shell', name: 'Shell', monacoLanguage: 'shell', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'dockerfile', name: 'Dockerfile', monacoLanguage: 'dockerfile', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'c', name: 'C', monacoLanguage: 'c', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'cpp', name: 'C++', monacoLanguage: 'cpp', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'csharp', name: 'C#', monacoLanguage: 'csharp', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'go', name: 'Go', monacoLanguage: 'go', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'rust', name: 'Rust', monacoLanguage: 'rust', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'php', name: 'PHP', monacoLanguage: 'php', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'ruby', name: 'Ruby', monacoLanguage: 'ruby', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'swift', name: 'Swift', monacoLanguage: 'swift', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'kotlin', name: 'Kotlin', monacoLanguage: 'kotlin', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'scala', name: 'Scala', monacoLanguage: 'scala', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'r', name: 'R', monacoLanguage: 'r', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'lua', name: 'Lua', monacoLanguage: 'lua', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'perl', name: 'Perl', monacoLanguage: 'perl', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'objective-c', name: 'Objective-C', monacoLanguage: 'objective-c', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'vb', name: 'Visual Basic', monacoLanguage: 'vb', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'fsharp', name: 'F#', monacoLanguage: 'fsharp', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'dart', name: 'Dart', monacoLanguage: 'dart', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'elixir', name: 'Elixir', monacoLanguage: 'elixir', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'haskell', name: 'Haskell', monacoLanguage: 'haskell', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'julia', name: 'Julia', monacoLanguage: 'julia', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'clojure', name: 'Clojure', monacoLanguage: 'clojure', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'coffeescript', name: 'CoffeeScript', monacoLanguage: 'coffeescript', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'pascal', name: 'Pascal', monacoLanguage: 'pascal', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'fortran', name: 'Fortran', monacoLanguage: 'fortran', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'scheme', name: 'Scheme', monacoLanguage: 'scheme', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'protobuf', name: 'Protocol Buffers', monacoLanguage: 'protobuf', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'solidity', name: 'Solidity', monacoLanguage: 'solidity', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'systemverilog', name: 'SystemVerilog', monacoLanguage: 'systemverilog', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'verilog', name: 'Verilog', monacoLanguage: 'verilog', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'vhdl', name: 'VHDL', monacoLanguage: 'vhdl', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'tcl', name: 'Tcl', monacoLanguage: 'tcl', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'powershell', name: 'PowerShell', monacoLanguage: 'powershell', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'bat', name: 'Batch', monacoLanguage: 'bat', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'sass', name: 'Sass', monacoLanguage: 'sass', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'handlebars', name: 'Handlebars', monacoLanguage: 'handlebars', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'pug', name: 'Pug', monacoLanguage: 'pug', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'svelte', name: 'Svelte', monacoLanguage: 'svelte', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'razor', name: 'Razor', monacoLanguage: 'razor', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'redis', name: 'Redis', monacoLanguage: 'redis', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'azcli', name: 'Azure CLI', monacoLanguage: 'azcli', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'hcl', name: 'HCL (Terraform)', monacoLanguage: 'hcl', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'terraform', name: 'Terraform', monacoLanguage: 'terraform', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'dockercompose', name: 'Docker Compose', monacoLanguage: 'yaml', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'ini', name: 'INI', monacoLanguage: 'ini', isDedicatedWorker: false, supportsFormatting: false },
  { id: 'log', name: 'Log', monacoLanguage: 'log', isDedicatedWorker: false, supportsFormatting: false },
];

export { SUPPORTED_LANGUAGES };

/**
 * 获取默认编辑器配置
 * @returns 默认编辑器配置对象
 */
const getDefaultEditorSettings = (): CodeDiffEditorSettings => ({
  fontSize: 14,
  lineNumbers: 'on',
  wordWrap: true,
  minimap: true,
  renderIndicators: true,
  folding: true,
  tabSize: 2,
  autoClosingBrackets: true,
  quickSuggestions: true,
  renderSideBySide: true,
  hideUnchangedRegions: true,
  renderOverviewRuler: true,
  enableSplitViewResizing: true,
  smoothScrolling: true,
  scrollBeyondLastLine: false,
});

/**
 * CodeDiff Store
 */
export const useCodeDiffStore = defineStore('codeDiff', () => {
  // ====================================
  // 响应式状态
  // ====================================

  /**
   * 选中的语言
   */
  const selectedLanguage = ref<LanguageType>('json');

  /**
   * 输出格式
   */
  const outputFormat = ref<OutputFormatType>('side-by-side');

  /**
   * 编辑器配置
   */
  const editorSettings = ref<CodeDiffEditorSettings>(getDefaultEditorSettings());

  /**
   * 左侧面板标题
   */
  const leftPanelTitle = ref<string>('旧代码');

  /**
   * 右侧面板标题
   */
  const rightPanelTitle = ref<string>('新代码');

  // ====================================
  // 计算属性
  // ====================================

  /**
   * 语言显示名称
   */
  const languageDisplay = computed<string>(() => {
    const lang = SUPPORTED_LANGUAGES.find(l => l.id === selectedLanguage.value);
    return lang?.name || selectedLanguage.value;
  });

  /**
   * 当前语言配置
   */
  const currentLanguageConfig = computed<LanguageConfig | undefined>(() => {
    return SUPPORTED_LANGUAGES.find(l => l.id === selectedLanguage.value);
  });

  /**
   * 是否为专用 Worker
   */
  const isDedicatedWorker = computed<boolean>(() => {
    return currentLanguageConfig.value?.isDedicatedWorker ?? false;
  });

  /**
   * 分组的语言列表
   */
  const groupedLanguages = computed(() => {
    return {
      dedicated: SUPPORTED_LANGUAGES.filter(l => l.isDedicatedWorker),
      other: SUPPORTED_LANGUAGES.filter(l => !l.isDedicatedWorker),
    };
  });

  /**
   * 所有语言列表
   */
  const allLanguages = computed<LanguageConfig[]>(() => SUPPORTED_LANGUAGES);

  /**
   * 编辑器配置选项
   * 用于传递给 MonacoDiffEditor 组件
   */
  const editorOptions = computed<monaco.editor.IDiffEditorConstructionOptions>(() => ({
    readOnly: false,
    originalEditable: true,
    automaticLayout: true,
    fontSize: editorSettings.value.fontSize,
    lineNumbers: editorSettings.value.lineNumbers,
    wordWrap: editorSettings.value.wordWrap ? 'on' : 'off',
    minimap: { enabled: editorSettings.value.minimap },
    renderIndicators: editorSettings.value.renderIndicators,
    folding: editorSettings.value.folding,
    tabSize: editorSettings.value.tabSize,
    autoClosingBrackets: editorSettings.value.autoClosingBrackets ? 'always' : 'never',
    quickSuggestions: editorSettings.value.quickSuggestions,
    renderSideBySide: editorSettings.value.renderSideBySide,
    hideUnchangedRegions: { enabled: editorSettings.value.hideUnchangedRegions },
    renderOverviewRuler: editorSettings.value.renderOverviewRuler,
    enableSplitViewResizing: editorSettings.value.enableSplitViewResizing,
    smoothScrolling: editorSettings.value.smoothScrolling,
    scrollBeyondLastLine: editorSettings.value.scrollBeyondLastLine,
  }));

  // ====================================
  // Store 方法
  // ====================================

  /**
   * 设置语言
   * @param language - 语言类型
   */
  const setLanguage = (language: LanguageType): void => {
    selectedLanguage.value = language;
  };

  /**
   * 设置输出格式
   * @param format - 输出格式类型
   */
  const setOutputFormat = (format: OutputFormatType): void => {
    outputFormat.value = format;
  };

  /**
   * 更新编辑器配置
   * @param newSettings - 新的编辑器配置（部分）
   */
  const updateEditorSettings = (newSettings: Partial<CodeDiffEditorSettings>): void => {
    editorSettings.value = { ...editorSettings.value, ...newSettings };
  };

  /**
   * 重置编辑器配置为默认值
   */
  const resetEditorSettings = (): void => {
    editorSettings.value = getDefaultEditorSettings();
  };

  /**
   * 重置所有设置为默认值
   */
  const resetSettings = (): void => {
    selectedLanguage.value = 'json';
    outputFormat.value = 'side-by-side';
    editorSettings.value = getDefaultEditorSettings();
    leftPanelTitle.value = '旧代码';
    rightPanelTitle.value = '新代码';
  };

  /**
   * 设置左侧面板标题
   * @param title - 标题文本
   */
  const setLeftPanelTitle = (title: string): void => {
    leftPanelTitle.value = title;
  };

  /**
   * 设置右侧面板标题
   * @param title - 标题文本
   */
  const setRightPanelTitle = (title: string): void => {
    rightPanelTitle.value = title;
  };

  return {
    selectedLanguage,
    outputFormat,
    editorSettings,
    leftPanelTitle,
    rightPanelTitle,
    languageDisplay,
    currentLanguageConfig,
    isDedicatedWorker,
    groupedLanguages,
    allLanguages,
    editorOptions,
    setLanguage,
    setOutputFormat,
    updateEditorSettings,
    resetEditorSettings,
    resetSettings,
    setLeftPanelTitle,
    setRightPanelTitle,
  };
}, {
  persist: {
    key: 'codeDiff',
    storage: createChromeStorageAdapter('local'),
    pick: ['selectedLanguage', 'outputFormat', 'editorSettings', 'leftPanelTitle', 'rightPanelTitle'],
  },
});
