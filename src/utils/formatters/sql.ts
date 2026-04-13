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
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorName = error instanceof Error ? error.name : 'Error';

  let line: number | undefined;
  let column: number | undefined;

  // 尝试多种错误格式匹配
  // 格式1: line X
  const lineMatch = errorMessage.match(/line\s*(\d+)/i);
  if (lineMatch) {
    line = parseInt(lineMatch[1], 10);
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
  }

  // 友好化错误信息
  let friendlyMessage = errorMessage;
  let hint: string | undefined;

  if (errorMessage.toLowerCase().includes('syntax')) {
    friendlyMessage = 'SQL 语法错误';

    // 尝试提供更具体的提示
    if (errorMessage.toLowerCase().includes('unexpected')) {
      hint = '请检查 SQL 语句的语法结构';
    }
  } else if (errorMessage.toLowerCase().includes('unexpected')) {
    friendlyMessage = '意外的符号';
    hint = '请检查是否有拼写错误或多余的符号';
  } else if (errorMessage.toLowerCase().includes('missing')) {
    friendlyMessage = '缺少必要的元素';
    hint = '请检查 SQL 语句是否完整';
  }

  // 如果错误信息太长，截取关键部分
  if (friendlyMessage.length > 100) {
    const colonIndex = friendlyMessage.indexOf(':');
    if (colonIndex > 0 && colonIndex < 50) {
      friendlyMessage = friendlyMessage.substring(0, colonIndex + 50);
    } else {
      friendlyMessage = friendlyMessage.substring(0, 100) + '...';
    }
  }

  // 生成代码片段
  let codeSnippet: string | undefined;
  if (line && code) {
    const lines = code.split('\n');
    if (line > 0 && line <= lines.length) {
      const startLine = Math.max(1, line - 2);
      const endLine = Math.min(lines.length, line + 2);
      const snippetLines = lines.slice(startLine - 1, endLine);
      codeSnippet = snippetLines.map((l, i) => {
        const lineNum = startLine + i;
        const prefix = lineNum === line ? '>>> ' : '    ';
        return `${prefix}${lineNum}: ${l}`;
      }).join('\n');
    }
  }

  // 构建详细错误信息
  let detail = errorMessage;
  if (errorName && errorName !== 'Error' && !errorMessage.startsWith(errorName)) {
    detail = `${errorName}: ${errorMessage}`;
  }

  return {
    message: friendlyMessage,
    line,
    column,
    detail,
    codeSnippet,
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
