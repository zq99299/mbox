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
 * 解析 Prettier 错误信息
 * @param error - 原始错误
 * @param code - 源代码
 * @returns 格式化错误信息
 */
const parsePrettierError = (error: unknown, code: string): FormatError => {
  console.log('[Prettier] === 错误解析开始 ===');
  console.log('[Prettier] 原始错误对象:', error);
  
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorName = error instanceof Error ? error.name : 'Error';
  
  console.log('[Prettier] 错误名称:', errorName);
  console.log('[Prettier] 错误信息:', errorMessage);

  let line: number | undefined;
  let column: number | undefined;

  // 尝试多种错误格式匹配
  // 格式1: (行:列) - Prettier 标准格式
  const lineColMatch = errorMessage.match(/\((\d+):(\d+)\)/);
  if (lineColMatch) {
    line = parseInt(lineColMatch[1], 10);
    column = parseInt(lineColMatch[2], 10);
    console.log('[Prettier] 格式1匹配成功 - (行:列):', { line, column });
  }

  // 格式2: line X, column Y
  if (!line) {
    const lineMatch = errorMessage.match(/line\s+(\d+)/i);
    const colMatch = errorMessage.match(/column\s+(\d+)/i);
    if (lineMatch) {
      line = parseInt(lineMatch[1], 10);
      if (colMatch) {
        column = parseInt(colMatch[1], 10);
      }
      console.log('[Prettier] 格式2匹配成功 - line X, column Y:', { line, column });
    }
  }

  // 格式3: at line X:Y
  if (!line) {
    const atMatch = errorMessage.match(/at\s+line\s+(\d+):(\d+)/i);
    if (atMatch) {
      line = parseInt(atMatch[1], 10);
      column = parseInt(atMatch[2], 10);
      console.log('[Prettier] 格式3匹配成功 - at line X:Y:', { line, column });
    }
  }

  console.log('[Prettier] 最终解析结果:', { line, column });

  // 生成错误信息
  let message = '格式化错误';
  if (errorMessage.includes('Unexpected token')) {
    message = '意外的符号';
  } else if (errorMessage.includes('Expecting')) {
    message = '缺少必要的符号';
  } else if (errorMessage.includes('Unexpected end')) {
    message = '代码不完整';
  } else if (errorMessage.includes('Duplicate key')) {
    message = '重复的键名';
  }

  // 生成修复建议
  let suggestion: string | undefined;
  if (errorMessage.includes('expected ","')) {
    suggestion = `第 ${line && line > 1 ? line - 1 : '?'} 行末尾可能缺少逗号分隔符`;
  } else if (errorMessage.includes('Expecting colon')) {
    suggestion = '对象属性名后缺少冒号 ":"';
  } else if (errorMessage.includes('Unexpected end')) {
    suggestion = '代码可能不完整，请检查是否缺少结束符号';
  } else if (errorMessage.includes('Duplicate key')) {
    suggestion = '对象中存在重复的键名，请检查并修改';
  } else if (errorMessage.includes('Unexpected string')) {
    suggestion = '字符串格式可能有误，请检查引号是否匹配';
  }

  // 生成代码定位示意图
  let codeSnippet: string | undefined;
  if (line && code) {
    const lines = code.split('\n');
    if (line > 0 && line <= lines.length) {
      const startLine = Math.max(1, line - 2);
      const endLine = Math.min(lines.length, line + 2);
      const snippetLines = lines.slice(startLine - 1, endLine);
      const maxLineNum = endLine;
      const lineNumWidth = String(maxLineNum).length;
      
      codeSnippet = snippetLines.map((l, i) => {
        const lineNum = startLine + i;
        const isErrorLine = lineNum === line;
        const lineNumStr = String(lineNum).padStart(lineNumWidth, ' ');
        const prefix = isErrorLine ? '>>>' : '   ';
        let lineContent = `${prefix}${lineNumStr}: ${l}`;
        
        // 如果是错误行且有列号，添加错误指示符
        if (isErrorLine && column) {
          const indicatorSpaces = '   ' + lineNumStr + ': ' + ' '.repeat(column - 1);
          lineContent += `\n${indicatorSpaces}^`;
        }
        
        return lineContent;
      }).join('\n');
    }
  }

  // 构建原始错误信息
  let rawError = errorMessage;
  if (errorName && errorName !== 'Error' && !errorMessage.startsWith(errorName)) {
    rawError = `${errorName}: ${errorMessage}`;
  }

  console.log('[Prettier] 错误信息:', message);
  console.log('[Prettier] 修复建议:', suggestion);
  console.log('[Prettier] 代码片段:', codeSnippet ? '已生成' : '未生成');
  console.log('[Prettier] 原始错误:', rawError ? '已生成' : '未生成');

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
