// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * SQL 格式化器
 *
 * 使用 sql-formatter 格式化 SQL 代码，支持多种 SQL 方言
 *
 * @module utils/formatters/sql
 */

import { format as formatSql, type FormatOptionsWithLanguage } from 'sql-formatter';
import type { FormatResult, FormatError } from './types';
import { SQL_LANGUAGE_MAP } from './types';

/**
 * SQL 格式化器支持的语言列表
 */
export const SQL_SUPPORTED_LANGUAGES = Object.keys(SQL_LANGUAGE_MAP);

/**
 * 解析 SQL 格式化错误
 * @param error - 错误对象
 * @param code - 源代码
 * @returns 格式化错误信息
 */
const parseSqlError = (error: unknown, code: string): FormatError => {
  console.log('[SQL] === 错误解析开始 ===');
  console.log('[SQL] 原始错误对象:', error);
  
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorName = error instanceof Error ? error.name : 'Error';
  
  console.log('[SQL] 错误名称:', errorName);
  console.log('[SQL] 错误信息:', errorMessage);

  let line: number | undefined;
  let column: number | undefined;

  // 尝试多种错误格式匹配
  // 格式1: line X
  const lineMatch = errorMessage.match(/line\s*(\d+)/i);
  if (lineMatch) {
    line = parseInt(lineMatch[1], 10);
    console.log('[SQL] 格式1匹配成功 - line X:', { line });
  }

  // 格式2: at position X (计算行号)
  const posMatch = errorMessage.match(/at\s+position\s+(\d+)/i);
  if (posMatch && !line) {
    const position = parseInt(posMatch[1], 10);
    const lines = code.split('\n');
    let currentPos = 0;
    for (let i = 0; i < lines.length; i++) {
      if (currentPos + lines[i].length >= position) {
        line = i + 1;
        column = position - currentPos + 1;
        break;
      }
      currentPos += lines[i].length + 1; // +1 for newline
    }
    console.log('[SQL] 格式2匹配成功 - at position:', { line, column });
  }

  console.log('[SQL] 最终解析结果:', { line, column });

  // 生成错误信息
  let message = 'SQL 格式化错误';
  
  // 提取意外的符号
  const unexpectedMatch = errorMessage.match(/Unexpected\s+"([^"]+)"/i);
  const unexpectedSymbol = unexpectedMatch ? unexpectedMatch[1] : undefined;

  if (errorMessage.toLowerCase().includes('parse error')) {
    message = 'SQL 解析错误';
    if (unexpectedSymbol) {
      message += `：意外的符号 "${unexpectedSymbol}"`;
    }
  } else if (errorMessage.toLowerCase().includes('syntax')) {
    message = 'SQL 语法错误';
  } else if (errorMessage.toLowerCase().includes('unexpected')) {
    message = '意外的符号';
  } else if (errorMessage.toLowerCase().includes('missing')) {
    message = '缺少必要的元素';
  }

  // 生成修复建议
  let suggestion: string | undefined;
  if (errorMessage.toLowerCase().includes('default') && 
      errorMessage.toLowerCase().includes('dialect')) {
    suggestion = '建议使用更具体的 SQL 方言（如 mysql、postgresql 等）以获得更准确的格式化';
  } else if (errorMessage.toLowerCase().includes('unexpected')) {
    suggestion = '请检查 SQL 语句的语法结构，确保符号使用正确';
  } else if (errorMessage.toLowerCase().includes('missing')) {
    suggestion = '请检查 SQL 语句是否完整';
  }

  console.log('[SQL] 错误信息:', message);
  console.log('[SQL] 修复建议:', suggestion);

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

  console.log('[SQL] 代码片段:', codeSnippet ? '已生成' : '未生成');
  console.log('[SQL] 原始错误:', rawError ? '已生成' : '未生成');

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
 * 使用 sql-formatter 格式化 SQL 代码
 * @param code - 待格式化的 SQL 代码
 * @param language - 语言 ID（sql, mysql, pgsql, redshift）
 * @returns 格式化结果
 */
export const formatWithSqlFormatter = async (
  code: string,
  language: string
): Promise<FormatResult> => {
  const dialect = SQL_LANGUAGE_MAP[language];
  
  if (!dialect) {
    return {
      success: false,
      error: {
        message: `不支持的 SQL 方言: ${language}`,
      },
    };
  }
  
  try {
    const options: FormatOptionsWithLanguage = {
      language: dialect as 'sql' | 'mysql' | 'postgresql' | 'redshift',
      tabWidth: 2,
      useTabs: false,
      keywordCase: 'upper',
      linesBetweenQueries: 2,
    };
    
    const formatted = formatSql(code, options);
    
    return {
      success: true,
      code: formatted,
    };
  } catch (error) {
    return {
      success: false,
      error: parseSqlError(error, code),
    };
  }
};

/**
 * 检查语言是否支持 SQL 格式化
 * @param language - 语言 ID
 * @returns 是否支持
 */
export const isSqlSupported = (language: string): boolean => {
  return language in SQL_LANGUAGE_MAP;
};

export { formatWithSqlFormatter as formatWithSql };
