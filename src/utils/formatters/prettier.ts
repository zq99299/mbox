// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Prettier 格式化器
 *
 * 使用 Prettier 格式化代码，支持多种语言
 *
 * @module utils/formatters/prettier
 */

import { format as formatPrettier } from 'prettier/standalone';
import * as parserBabel from 'prettier/plugins/babel';
import * as parserEstree from 'prettier/plugins/estree';
import * as parserTypeScript from 'prettier/plugins/typescript';
import * as parserHtml from 'prettier/plugins/html';
import * as parserCss from 'prettier/plugins/postcss';
import * as parserYaml from 'prettier/plugins/yaml';
import * as parserMarkdown from 'prettier/plugins/markdown';
import * as parserGraphql from 'prettier/plugins/graphql';
import type { FormatResult, FormatError } from './types';
import { PRETTIER_LANGUAGE_MAP, ERROR_MESSAGE_MAP } from './types';

/**
 * Prettier 支持的语言列表
 */
export const PRETTIER_SUPPORTED_LANGUAGES = Object.keys(PRETTIER_LANGUAGE_MAP);

/**
 * 获取 Prettier 插件
 * @param parser - 解析器名称
 * @returns 插件对象数组
 */
const getPlugins = (parser: string): unknown[] => {
  // 基础插件映射
  const basePluginMap: Record<string, unknown> = {
    // JavaScript 系列 - 需要 estree 插件
    babel: parserBabel,
    'babel-flow': parserBabel,
    flow: parserBabel,
    'babel-ts': parserBabel,

    // TypeScript - 有独立插件
    typescript: parserTypeScript,

    // CSS 系列
    css: parserCss,
    scss: parserCss,
    less: parserCss,

    // HTML 系列
    html: parserHtml,
    angular: parserHtml,
    lwc: parserHtml,
    mjml: parserHtml,

    // JSON 系列 - 使用 babel 插件
    json: parserBabel,
    json5: parserBabel,
    jsonc: parserBabel,
    'json-stringify': parserBabel,

    // 其他
    yaml: parserYaml,
    markdown: parserMarkdown,
    mdx: parserMarkdown,
    vue: parserHtml,
    graphql: parserGraphql,
  };

  const basePlugin = basePluginMap[parser];
  if (!basePlugin) return [];

  // babel 相关的 parser 需要 estree 插件
  const needsEstree = [
    'babel',
    'babel-flow',
    'flow',
    'babel-ts',
    'json',
    'json5',
    'jsonc',
    'json-stringify',
  ];

  if (needsEstree.includes(parser)) {
    return [basePlugin, parserEstree];
  }

  return [basePlugin];
};

/**
 * 错误位置信息
 */
interface ErrorPosition {
  line?: number;
  column?: number;
}

/**
 * 从错误消息中提取行列号
 * @param errorMessage - 错误消息
 * @returns 错误位置信息
 */
const extractErrorPosition = (errorMessage: string): ErrorPosition => {
  const lineColMatch = errorMessage.match(/\((\d+):(\d+)\)/);
  if (lineColMatch) {
    return {
      line: parseInt(lineColMatch[1], 10),
      column: parseInt(lineColMatch[2], 10),
    };
  }

  const lineMatch = errorMessage.match(/line\s+(\d+)/i);
  if (lineMatch) {
    const colMatch = errorMessage.match(/column\s+(\d+)/i);
    return {
      line: parseInt(lineMatch[1], 10),
      column: colMatch ? parseInt(colMatch[1], 10) : undefined,
    };
  }

  const atMatch = errorMessage.match(/at\s+line\s+(\d+):(\d+)/i);
  if (atMatch) {
    return {
      line: parseInt(atMatch[1], 10),
      column: parseInt(atMatch[2], 10),
    };
  }

  return {};
};

/**
 * 从错误消息中提取友好的错误描述
 * @param errorMessage - 错误消息
 * @returns 友好的错误描述
 */
const extractErrorMessage = (errorMessage: string): string => {
  const messageMap: Array<[RegExp, string]> = [
    [/Unterminated string/i, '字符串未闭合'],
    [/Unterminated template/i, '模板字符串未闭合'],
    [/Unexpected token/i, '意外的符号'],
    [/Expecting\b/i, '缺少必要的符号'],
    [/Unexpected end/i, '代码不完整'],
    [/Duplicate key/i, '重复的键名'],
    [/exactly one expression.*unexpected character/i, '表达式语法错误'],
  ];

  for (const [pattern, message] of messageMap) {
    if (pattern.test(errorMessage)) {
      return message;
    }
  }

  return '格式化错误';
};

/**
 * 从错误消息中生成修复建议
 * @param errorMessage - 错误消息
 * @param line - 错误行号
 * @returns 修复建议
 */
const generateSuggestion = (errorMessage: string, line?: number): string | undefined => {
  const suggestionMap: Array<[RegExp, string | ((line?: number) => string)]> = [
    [/Unterminated string/i, '字符串未正确闭合，请检查引号是否匹配'],
    [/Unterminated template/i, '模板字符串未闭合，请检查反引号是否匹配'],
    [/expected ","/i, (l) => `第 ${l && l > 1 ? l - 1 : '?'} 行末尾可能缺少逗号分隔符`],
    [/Expecting colon/i, '对象属性名后缺少冒号 ":"'],
    [/Unexpected end/i, '代码可能不完整，请检查是否缺少结束符号'],
    [/Duplicate key/i, '对象中存在重复的键名，请检查并修改'],
    [/Unexpected string/i, '字符串格式可能有误，请检查引号是否匹配'],
    [/exactly one expression.*unexpected character.*[`\'"]:/i, '可能是 JSON 对象缺少外层花括号 {}，请检查代码结构'],
  ];

  for (const [pattern, suggestion] of suggestionMap) {
    if (pattern.test(errorMessage)) {
      return typeof suggestion === 'function' ? suggestion(line) : suggestion;
    }
  }

  return undefined;
};

/**
 * 生成代码定位示意图
 * @param code - 源代码
 * @param line - 错误行号
 * @param column - 错误列号
 * @returns 代码定位示意图
 */
const generateCodeSnippet = (
  code: string,
  line?: number,
  column?: number
): string | undefined => {
  if (!line || !code) return undefined;

  const lines = code.split('\n');
  if (line <= 0 || line > lines.length) return undefined;

  const startLine = Math.max(1, line - 2);
  const endLine = Math.min(lines.length, line + 2);
  const snippetLines = lines.slice(startLine - 1, endLine);
  const maxLineNum = endLine;
  const lineNumWidth = String(maxLineNum).length;

  return snippetLines.map((l, i) => {
    const lineNum = startLine + i;
    const isErrorLine = lineNum === line;
    const lineNumStr = String(lineNum).padStart(lineNumWidth, ' ');
    const prefix = isErrorLine ? '>>>' : '   ';
    
    let displayLine = l;
    let errorColumn = column;
    
    // 处理长行，在错误位置附近截断
    if (isErrorLine && column && l.length > 120) {
      const contextLength = 40;
      const startPos = Math.max(0, column - 1 - contextLength);
      const endPos = Math.min(l.length, column - 1 + contextLength);
      
      if (startPos > 0) {
        displayLine = '...' + l.substring(startPos, endPos) + '...';
        errorColumn = contextLength + 3; // 3 是 '...' 的长度
      } else {
        displayLine = l.substring(0, endPos) + '...';
        errorColumn = column;
      }
    }
    
    let lineContent = `${prefix}${lineNumStr}: ${displayLine}`;

    if (isErrorLine && errorColumn) {
      const indicatorSpaces = '   ' + lineNumStr + ': ' + ' '.repeat(errorColumn - 1);
      lineContent += `\n${indicatorSpaces}^`;
    }

    return lineContent;
  }).join('\n');
};

/**
 * 解析 Prettier 错误信息
 * @param error - 原始错误
 * @param code - 源代码
 * @returns 格式化错误信息
 */
const parsePrettierError = (error: unknown, code: string): FormatError => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorName = error instanceof Error ? error.name : 'Error';

  const { line, column } = extractErrorPosition(errorMessage);
  const message = extractErrorMessage(errorMessage);
  const suggestion = generateSuggestion(errorMessage, line);
  const codeSnippet = generateCodeSnippet(code, line, column);

  let rawError = errorMessage;
  if (errorName && errorName !== 'Error' && !errorMessage.startsWith(errorName)) {
    rawError = `${errorName}: ${errorMessage}`;
  }

  return {
    message,
    line,
    column,
    codeSnippet,
    suggestion,
    rawError,
  };
};

/**
 * 使用 Prettier 格式化代码
 * @param code - 待格式化的代码
 * @param language - 语言 ID
 * @returns 格式化结果
 */
export const formatWithPrettier = async (
  code: string,
  language: string
): Promise<FormatResult> => {
  const parser = PRETTIER_LANGUAGE_MAP[language];

  if (!parser) {
    return {
      success: false,
      error: {
        message: `不支持的语言: ${language}`,
      },
    };
  }

  const plugins = getPlugins(parser);
  if (plugins.length === 0) {
    return {
      success: false,
      error: {
        message: `找不到 ${language} 的格式化插件`,
      },
    };
  }

  try {
    const formatted = await formatPrettier(code, {
      parser,
      plugins,
      printWidth: 100,
      tabWidth: 2,
      useTabs: false,
      semi: true,
      singleQuote: false,
      trailingComma: 'all',
      bracketSpacing: true,
      arrowParens: 'always',
      endOfLine: 'lf',
    });

    return {
      success: true,
      code: formatted,
    };
  } catch (error) {
    return {
      success: false,
      error: parsePrettierError(error, code),
    };
  }
};

/**
 * 检查语言是否支持 Prettier 格式化
 * @param language - 语言 ID
 * @returns 是否支持
 */
export const isPrettierSupported = (language: string): boolean => {
  return language in PRETTIER_LANGUAGE_MAP;
};
