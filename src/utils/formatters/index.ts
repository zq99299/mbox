// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 格式化服务入口
 *
 * 统一的代码格式化入口，根据语言类型路由到对应的格式化器
 *
 * 格式化优先级：
 * 1. Prettier → JS/TS/CSS/SCSS/HTML/JSON/YAML/Markdown/Vue 等
 * 2. sql-formatter → SQL/MySQL/PostgreSQL/Redshift 等
 * 3. Monaco 内置 → 作为 fallback
 *
 * @module utils/formatters
 */

import type { FormatResult, FormatterType } from './types';
import { formatWithPrettier, isPrettierSupported } from './prettier';
import { formatWithSql, isSqlSupported } from './sql';
import { formatWithMonaco, isMonacoSupported } from './monaco';

export * from './types';
export { formatWithPrettier, isPrettierSupported } from './prettier';
export { formatWithSql, isSqlSupported } from './sql';
export { formatWithMonaco, isMonacoSupported } from './monaco';

/**
 * 获取语言对应的格式化器类型
 * @param language - 语言 ID
 * @returns 格式化器类型，如果不支持则返回 null
 */
export const getFormatterForLanguage = (language: string): FormatterType | null => {
  if (isPrettierSupported(language)) {
    return 'prettier';
  }
  if (isSqlSupported(language)) {
    return 'sql';
  }
  if (isMonacoSupported(language)) {
    return 'monaco';
  }
  return null;
};

/**
 * 检查语言是否支持格式化
 * @param language - 语言 ID
 * @returns 是否支持格式化
 */
export const isLanguageSupported = (language: string): boolean => {
  return getFormatterForLanguage(language) !== null;
};

/**
 * 格式化代码
 *
 * 根据语言类型自动选择合适的格式化器
 *
 * @param code - 待格式化的代码
 * @param language - 语言 ID
 * @returns 格式化结果
 *
 * @example
 * ```typescript
 * const result = await formatCode(jsonString, 'json');
 * if (result.success) {
 *   console.log(result.code);
 * } else {
 *   console.error(result.error.message);
 * }
 * ```
 */
export const formatCode = async (
  code: string,
  language: string
): Promise<FormatResult> => {
  if (!code || !code.trim()) {
    return {
      success: false,
      error: {
        message: '代码为空，无法格式化',
      },
    };
  }

  const formatter = getFormatterForLanguage(language);
  
  switch (formatter) {
    case 'prettier':
      return formatWithPrettier(code, language);
    
    case 'sql':
      return formatWithSql(code, language);
    
    case 'monaco':
      return formatWithMonaco(code, language);
    
    default:
      return {
        success: false,
        error: {
          message: `${language} 语言暂不支持格式化`,
          detail: '当前支持的格式化语言：JavaScript、TypeScript、CSS、SCSS、Less、HTML、JSON、YAML、Markdown、Vue、GraphQL、SQL、MySQL、PostgreSQL、Redshift',
        },
      };
  }
};

/**
 * 获取所有支持格式化的语言列表
 * @returns 支持格式化的语言 ID 数组
 */
export const getSupportedLanguages = (): string[] => {
  const prettierLangs = ['javascript', 'typescript', 'css', 'scss', 'less', 'html', 'json', 'json5', 'yaml', 'markdown', 'vue', 'graphql'];
  const sqlLangs = ['sql', 'mysql', 'pgsql', 'redshift'];
  const monacoLangs = ['json', 'javascript', 'typescript', 'css', 'html'];
  
  const allLangs = new Set([...prettierLangs, ...sqlLangs, ...monacoLangs]);
  return Array.from(allLangs);
};
