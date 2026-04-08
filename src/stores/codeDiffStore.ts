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
   * 语言 ID
   */
  id: string;
  /**
   * 语言显示名称
   */
  name: string;
  /**
   * 是否为专用 Worker（提供完整功能）
   */
  isDedicatedWorker: boolean;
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
 * 分为两组：
 * 1. 专用 Worker（isDedicatedWorker: true）：提供完整功能（智能提示、错误检查、自动补全）
 * 2. 其他语言（isDedicatedWorker: false）：使用通用 Worker，仅提供基础语法高亮
 *
 * Monaco Editor 支持 70+ 种语言，这里列出所有支持的语言
 */
const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  // ========================================
  // 专用 Worker 语言（提供完整功能）
  // ========================================
  { id: 'json', name: 'JSON', isDedicatedWorker: true },
  { id: 'javascript', name: 'JavaScript', isDedicatedWorker: true },
  { id: 'typescript', name: 'TypeScript', isDedicatedWorker: true },
  { id: 'css', name: 'CSS', isDedicatedWorker: true },
  { id: 'html', name: 'HTML', isDedicatedWorker: true },

  // ========================================
  // 其他语言（使用通用 Worker，仅提供基础语法高亮）
  // ========================================
  { id: 'python', name: 'Python', isDedicatedWorker: false },
  { id: 'java', name: 'Java', isDedicatedWorker: false },
  { id: 'yaml', name: 'YAML', isDedicatedWorker: false },
  { id: 'xml', name: 'XML', isDedicatedWorker: false },
  { id: 'markdown', name: 'Markdown', isDedicatedWorker: false },
  { id: 'sql', name: 'SQL', isDedicatedWorker: false },
  { id: 'shell', name: 'Shell', isDedicatedWorker: false },
  { id: 'dockerfile', name: 'Dockerfile', isDedicatedWorker: false },
  { id: 'c', name: 'C', isDedicatedWorker: false },
  { id: 'cpp', name: 'C++', isDedicatedWorker: false },
  { id: 'csharp', name: 'C#', isDedicatedWorker: false },
  { id: 'go', name: 'Go', isDedicatedWorker: false },
  { id: 'rust', name: 'Rust', isDedicatedWorker: false },
  { id: 'php', name: 'PHP', isDedicatedWorker: false },
  { id: 'ruby', name: 'Ruby', isDedicatedWorker: false },
  { id: 'swift', name: 'Swift', isDedicatedWorker: false },
  { id: 'kotlin', name: 'Kotlin', isDedicatedWorker: false },
  { id: 'scala', name: 'Scala', isDedicatedWorker: false },
  { id: 'r', name: 'R', isDedicatedWorker: false },
  { id: 'lua', name: 'Lua', isDedicatedWorker: false },
  { id: 'perl', name: 'Perl', isDedicatedWorker: false },
  { id: 'objective-c', name: 'Objective-C', isDedicatedWorker: false },
  { id: 'vb', name: 'Visual Basic', isDedicatedWorker: false },
  { id: 'fsharp', name: 'F#', isDedicatedWorker: false },
  { id: 'dart', name: 'Dart', isDedicatedWorker: false },
  { id: 'elixir', name: 'Elixir', isDedicatedWorker: false },
  { id: 'haskell', name: 'Haskell', isDedicatedWorker: false },
  { id: 'julia', name: 'Julia', isDedicatedWorker: false },
  { id: 'clojure', name: 'Clojure', isDedicatedWorker: false },
  { id: 'coffeescript', name: 'CoffeeScript', isDedicatedWorker: false },
  { id: 'pascal', name: 'Pascal', isDedicatedWorker: false },
  { id: 'fortran', name: 'Fortran', isDedicatedWorker: false },
  { id: 'scheme', name: 'Scheme', isDedicatedWorker: false },
  { id: 'graphql', name: 'GraphQL', isDedicatedWorker: false },
  { id: 'protobuf', name: 'Protocol Buffers', isDedicatedWorker: false },
  { id: 'solidity', name: 'Solidity', isDedicatedWorker: false },
  { id: 'systemverilog', name: 'SystemVerilog', isDedicatedWorker: false },
  { id: 'verilog', name: 'Verilog', isDedicatedWorker: false },
  { id: 'vhdl', name: 'VHDL', isDedicatedWorker: false },
  { id: 'tcl', name: 'Tcl', isDedicatedWorker: false },
  { id: 'powershell', name: 'PowerShell', isDedicatedWorker: false },
  { id: 'bat', name: 'Batch', isDedicatedWorker: false },
  { id: 'scss', name: 'SCSS', isDedicatedWorker: false },
  { id: 'less', name: 'Less', isDedicatedWorker: false },
  { id: 'sass', name: 'Sass', isDedicatedWorker: false },
  { id: 'handlebars', name: 'Handlebars', isDedicatedWorker: false },
  { id: 'pug', name: 'Pug', isDedicatedWorker: false },
  { id: 'vue', name: 'Vue', isDedicatedWorker: false },
  { id: 'svelte', name: 'Svelte', isDedicatedWorker: false },
  { id: 'razor', name: 'Razor', isDedicatedWorker: false },
  { id: 'redis', name: 'Redis', isDedicatedWorker: false },
  { id: 'mysql', name: 'MySQL', isDedicatedWorker: false },
  { id: 'pgsql', name: 'PostgreSQL', isDedicatedWorker: false },
  { id: 'redshift', name: 'Redshift', isDedicatedWorker: false },
  { id: 'azcli', name: 'Azure CLI', isDedicatedWorker: false },
  { id: 'hcl', name: 'HCL (Terraform)', isDedicatedWorker: false },
  { id: 'terraform', name: 'Terraform', isDedicatedWorker: false },
  { id: 'dockercompose', name: 'Docker Compose', isDedicatedWorker: false },
  { id: 'ini', name: 'INI', isDedicatedWorker: false },
  { id: 'log', name: 'Log', isDedicatedWorker: false },
  { id: 'plaintext', name: '纯文本', isDedicatedWorker: false },
];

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
