// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Monaco 格式化器
 *
 * 使用 Monaco Editor 内置的格式化功能
 * 仅支持 JSON、JavaScript、TypeScript、CSS、HTML
 *
 * @module utils/formatters/monaco
 */

import type * as monaco from 'monaco-editor';
import type { FormatResult, FormatError } from './types';

/**
 * Monaco 内置格式化支持的语言
 */
export const MONACO_SUPPORTED_LANGUAGES = ['json', 'javascript', 'typescript', 'css', 'html'];

/**
 * 解析 Monaco 格式化错误
 * @param error - 错误对象
 * @param code - 源代码
 * @returns 格式化错误信息
 */
const parseMonacoError = (error: unknown, code: string): FormatError => {
  console.log('[Monaco] === 错误解析开始 ===');
  console.log('[Monaco] 原始错误对象:', error);
  
  const errorMessage = error instanceof Error ? error.message : String(error);
  console.log('[Monaco] 错误信息:', errorMessage);
  
  const lineMatch = errorMessage.match(/line (\d+)/i);
  const columnMatch = errorMessage.match(/column (\d+)/i);
  
  const line = lineMatch ? parseInt(lineMatch[1], 10) : undefined;
  const column = columnMatch ? parseInt(columnMatch[1], 10) : undefined;
  
  console.log('[Monaco] 行号匹配:', lineMatch ? '成功' : '失败');
  console.log('[Monaco] 列号匹配:', columnMatch ? '成功' : '失败');
  console.log('[Monaco] 最终解析结果:', { line, column });

  // 生成错误信息
  let message = 'Monaco 格式化错误';
  if (errorMessage.toLowerCase().includes('parse error')) {
    message = '解析错误';
  } else if (errorMessage.toLowerCase().includes('syntax')) {
    message = '语法错误';
  }

  // 生成修复建议
  let suggestion: string | undefined;
  if (errorMessage.toLowerCase().includes('parse error') || 
      errorMessage.toLowerCase().includes('syntax')) {
    suggestion = '请检查代码语法，确保格式正确';
  }

  console.log('[Monaco] 错误信息:', message);
  console.log('[Monaco] 修复建议:', suggestion);
  
  console.log('[Monaco] 返回错误信息:', {
    message,
    line,
    column,
    suggestion,
    rawError: errorMessage,
  });
  
  return {
    message,
    line,
    column,
    suggestion,
    rawError: errorMessage,
  };
};

/**
 * 使用 Monaco Editor 格式化代码
 *
 * 注意：此函数需要在 Monaco Editor 环境中调用
 * 它不直接格式化代码，而是返回一个标识，让调用方使用 Monaco 的 action
 *
 * @param _code - 待格式化的代码（未使用）
 * @param language - 语言 ID
 * @returns 格式化结果
 */
export const formatWithMonaco = async (
  _code: string,
  language: string
): Promise<FormatResult> => {
  if (!MONACO_SUPPORTED_LANGUAGES.includes(language)) {
    return {
      success: false,
      error: {
        message: `Monaco Editor 不支持 ${language} 语言的格式化`,
      },
    };
  }
  
  return {
    success: true,
    code: _code,
  };
};

/**
 * 检查语言是否支持 Monaco 格式化
 * @param language - 语言 ID
 * @returns 是否支持
 */
export const isMonacoSupported = (language: string): boolean => {
  return MONACO_SUPPORTED_LANGUAGES.includes(language);
};

/**
 * 使用 Monaco Editor 实例执行格式化
 *
 * @param editor - Monaco Editor 实例
 * @returns 是否格式化成功
 */
export const executeMonacoFormat = (editor: monaco.editor.IStandaloneCodeEditor): boolean => {
  const action = editor.getAction('editor.action.formatDocument');
  if (action) {
    action.run();
    return true;
  }
  return false;
};
