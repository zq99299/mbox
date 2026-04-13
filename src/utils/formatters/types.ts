/**
 * 格式化服务类型定义
 *
 * 定义格式化器的输入输出类型和错误信息结构
 *
 * @module utils/formatters/types
 */

/**
 * 格式化错误信息
 */
export interface FormatError {
  /**
   * 简短错误描述
   */
  message: string;
  /**
   * 错误行号（从 1 开始）
   */
  line?: number;
  /**
   * 错误列号（从 1 开始）
   */
  column?: number;
  /**
   * 详细错误信息
   */
  detail?: string;
  /**
   * 错误代码片段
   */
  codeSnippet?: string;
}

/**
 * 格式化结果
 */
export interface FormatResult {
  /**
   * 是否格式化成功
   */
  success: boolean;
  /**
   * 格式化后的代码（成功时）
   */
  code?: string;
  /**
   * 错误信息（失败时）
   */
  error?: FormatError;
}

/**
 * 格式化器类型
 */
export type FormatterType = 'prettier' | 'sql' | 'monaco';

/**
 * 格式化器接口
 */
export interface Formatter {
  /**
   * 格式化器名称
   */
  name: FormatterType;
  /**
   * 支持的语言列表
   */
  supportedLanguages: string[];
  /**
   * 格式化代码
   * @param code - 待格式化的代码
   * @param language - 语言 ID
   * @returns 格式化结果
   */
  format(code: string, language: string): Promise<FormatResult>;
}

/**
 * Prettier 语言到 Parser 的映射
 *
 * 支持的语言列表（基于 Prettier 3.x）：
 * - JavaScript: babel, babel-flow, flow, espree, meriyah, acorn
 * - TypeScript: typescript, babel-ts
 * - CSS: css, scss, less
 * - HTML: html, angular, lwc, mjml
 * - JSON: json, json5, jsonc, json-stringify
 * - Other: yaml, markdown, mdx, vue, graphql
 */
export const PRETTIER_LANGUAGE_MAP: Record<string, string> = {
  // JavaScript 系列
  javascript: 'babel',
  'javascriptreact': 'babel',
  js: 'babel',
  jsx: 'babel',
  flow: 'flow',
  'babel-flow': 'babel-flow',

  // TypeScript 系列
  typescript: 'typescript',
  'typescriptreact': 'typescript',
  ts: 'typescript',
  tsx: 'typescript',
  'babel-ts': 'babel-ts',

  // CSS 系列
  css: 'css',
  scss: 'scss',
  less: 'less',

  // HTML 系列
  html: 'html',
  angular: 'angular',
  lwc: 'lwc',
  mjml: 'mjml',

  // JSON 系列
  json: 'json',
  json5: 'json5',
  jsonc: 'jsonc',
  'json-stringify': 'json-stringify',

  // 其他
  yaml: 'yaml',
  markdown: 'markdown',
  mdx: 'mdx',
  vue: 'vue',
  graphql: 'graphql',
};

/**
 * SQL 语言到方言的映射
 */
export const SQL_LANGUAGE_MAP: Record<string, string> = {
  sql: 'sql',
  mysql: 'mysql',
  pgsql: 'postgresql',
  postgresql: 'postgresql',
  redshift: 'redshift',
};

/**
 * 错误信息友好化映射
 */
export const ERROR_MESSAGE_MAP: Record<string, string> = {
  'Unexpected token': '意外的符号',
  'Expecting comma': '缺少逗号',
  'Expecting colon': '缺少冒号',
  'Unexpected end of JSON input': 'JSON 不完整，缺少结束符号',
  'Duplicate key': '重复的键名',
  'Unexpected string': '意外的字符串',
  'Unexpected number': '意外的数字',
  'Unexpected identifier': '意外的标识符',
  'Missing semicolon': '缺少分号',
  'Missing closing brace': '缺少右括号',
  'Missing closing bracket': '缺少右方括号',
};
