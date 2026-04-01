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
import { createChromeStorageAdapter } from './adapters/chromeStorageAdapter';

/**
 * 语言类型
 */
export type LanguageType = 'json' | 'javascript' | 'typescript' | 'python' | 'java' | 'yaml' | 'xml' | 'plaintext';

/**
 * 输出格式类型
 */
export type OutputFormatType = 'side-by-side' | 'line-by-line';

export const useCodeDiffStore = defineStore('codeDiff', () => {
  // ====================================
  // 状态
  // ====================================

  /**
   * 选中的语言
   * @default 'json'
   */
  const selectedLanguage = ref<LanguageType>('json');

  /**
   * 输出格式
   * @default 'side-by-side'
   */
  const outputFormat = ref<OutputFormatType>('side-by-side');

  // ====================================
  // 计算属性
  // ====================================

  /**
   * 语言显示名称
   * @returns 根据选中的语言返回显示名称
   */
  const languageDisplay = computed<string>(() => {
    const languageMap: Record<LanguageType, string> = {
      'json': 'JSON',
      'javascript': 'JavaScript',
      'typescript': 'TypeScript',
      'python': 'Python',
      'java': 'Java',
      'yaml': 'YAML',
      'xml': 'XML',
      'plaintext': '纯文本'
    };
    return languageMap[selectedLanguage.value] || selectedLanguage.value;
  });

  // ====================================
  // 方法
  // ====================================

  /**
   * 设置语言
   * @param language 语言类型
   */
  const setLanguage = (language: LanguageType): void => {
    selectedLanguage.value = language;
  };

  /**
   * 设置输出格式
   * @param format 输出格式类型
   */
  const setOutputFormat = (format: OutputFormatType): void => {
    outputFormat.value = format;
  };

  /**
   * 重置设置为默认值
   */
  const resetSettings = (): void => {
    selectedLanguage.value = 'json';
    outputFormat.value = 'side-by-side';
  };

  // ====================================
  // 返回状态和方法
  // ====================================

  return {
    selectedLanguage,
    outputFormat,
    languageDisplay,
    setLanguage,
    setOutputFormat,
    resetSettings,
  };
}, {
  persist: {
    key: 'codeDiff',
    storage: createChromeStorageAdapter('local'),
  },
});
