// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * Monaco Editor 环境配置
 *
 * 本模块负责配置 Monaco Editor 的 Worker 环境
 * Worker 是 Monaco Editor 在 Web Worker 中运行的语言服务
 *
 * @module utils/monaco-env
 */

/**
 * Worker 路径映射表
 *
 * 只需要配置专用 Worker 的语言，其他语言会自动使用 editor.worker.js
 *
 * 专用 Worker（提供完整功能：智能提示、错误检查、自动补全）：
 * - json: JSON 语言支持
 * - typescript/javascript: TypeScript/JavaScript 语言支持
 * - css: CSS 语言支持
 * - html: HTML 语言支持
 *
 * 其他 65+ 种语言使用通用 Worker（editor.worker.js），仅提供基础语法高亮
 *
 * @constant {Record<string, string>}
 */
const workerPathMap: Record<string, string> = {
  'json': 'json.worker.js',
  'typescript': 'ts.worker.js',
  'javascript': 'ts.worker.js',
  'css': 'css.worker.js',
  'html': 'html.worker.js',
}

/**
 * 获取 Worker 文件的 URL
 *
 * 根据语言标签获取对应的 Worker 文件路径
 * - 专用 Worker：从 workerPathMap 中获取
 * - 通用 Worker：使用 editor.worker.js
 *
 * @param {string} label - 语言标签（如 'json', 'typescript', 'python' 等）
 * @returns {string} Worker 文件的完整 URL
 *
 * @example
 * // 专用 Worker
 * getWorkerUrl('json')        // → 'chrome-extension://xxx/json.worker.js'
 * getWorkerUrl('typescript')  // → 'chrome-extension://xxx/ts.worker.js'
 *
 * // 通用 Worker
 * getWorkerUrl('yaml')        // → 'chrome-extension://xxx/editor.worker.js'
 * getWorkerUrl('python')      // → 'chrome-extension://xxx/editor.worker.js'
 */
function getWorkerUrl(label: string): string {
  // 优先使用专用 Worker，否则使用通用 Worker
  const workerFile = workerPathMap[label] || 'editor.worker.js'

  // Chrome Extension 环境：使用 chrome.runtime.getURL 获取扩展内部资源路径
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
    return chrome.runtime.getURL(workerFile)
  }

  // 普通环境：直接返回文件名
  return workerFile
}

/**
 * Worker 实例缓存
 *
 * 缓存已创建的 Worker 实例，避免重复创建
 * Key: 语言标签（如 'json', 'typescript'）
 * Value: Worker 实例
 *
 * @type {Map<string, Worker>}
 */
const workerCache: Map<string, Worker> = new Map()

/**
 * Monaco 环境接口
 *
 * 定义 Monaco Editor 需要的环境配置
 *
 * @interface MonacoEnvironment
 */
interface MonacoEnvironment {
  /**
   * 获取 Worker 实例的方法
   *
   * @param {string} workerId - Worker ID（通常与 label 相同）
   * @param {string} label - 语言标签
   * @returns {Worker} Worker 实例
   */
  getWorker?: (workerId: string, label: string) => Worker;

  /**
   * 获取 Worker URL 的方法
   *
   * @param {string} workerId - Worker ID
   * @param {string} label - 语言标签
   * @returns {string} Worker 文件的 URL
   */
  getWorkerUrl?: (workerId: string, label: string) => string;
}

/**
 * 扩展的 Window 接口
 *
 * 为 Window 接口添加 MonacoEnvironment 属性
 *
 * @interface Window
 */
declare global {
  interface Window {
    MonacoEnvironment?: MonacoEnvironment;
  }
}

/**
 * 初始化 Monaco 环境
 *
 * 配置 Monaco Editor 的 Worker 环境，包括：
 * 1. 设置 Worker 创建方法（getWorker）
 * 2. 设置 Worker URL 获取方法（getWorkerUrl）
 * 3. 实现 Worker 缓存机制
 * 4. 添加错误处理
 *
 * 工作流程：
 * 1. Monaco Editor 需要创建 Worker 时，会调用 getWorker 方法
 * 2. getWorker 方法首先检查缓存，如果存在则直接返回
 * 3. 如果不存在，则调用 getWorkerUrl 获取 Worker 文件路径
 * 4. 创建新的 Worker 实例，并添加错误处理
 * 5. 将 Worker 实例存入缓存，并返回
 *
 * @returns {void}
 */
function initMonacoEnvironment(): void {
  // 只在浏览器环境中执行
  if (typeof self !== 'undefined') {
    // 设置全局的 MonacoEnvironment 对象
    (self as Window).MonacoEnvironment = {
      /**
       * 获取或创建 Worker 实例
       *
       * @param {string} _workerId - Worker ID（未使用）
       * @param {string} label - 语言标签
       * @returns {Worker} Worker 实例
       */
      getWorker: function (_workerId: string, label: string) {
        const cacheKey = label

        // 检查缓存，如果存在则直接返回
        if (workerCache.has(cacheKey)) {
          return workerCache.get(cacheKey)!
        }

        // 获取 Worker 文件 URL
        const workerUrl = getWorkerUrl(label)
        console.log('[Monaco] Creating worker:', workerUrl)

        try {
          // 创建新的 Worker 实例
          const worker = new Worker(workerUrl)

          // 错误处理：Worker 运行时错误
          worker.onerror = (e) => {
            console.error('[Monaco] Worker error:', e.message)
            e.preventDefault()
          }

          // 错误处理：Worker 消息错误
          worker.onmessageerror = (e) => {
            console.error('[Monaco] Worker message error:', e)
          }

          // 存入缓存
          workerCache.set(cacheKey, worker)
          return worker
        } catch (err) {
          console.error('[Monaco] Failed to create worker:', err)
          throw err
        }
      },

      /**
       * 获取 Worker 文件 URL
       *
       * @param {string} _workerId - Worker ID（未使用）
       * @param {string} label - 语言标签
       * @returns {string} Worker 文件的 URL
       */
      getWorkerUrl: function (_workerId: string, label: string) {
        return getWorkerUrl(label)
      }
    }
  }
}

// 自动初始化 Monaco 环境
initMonacoEnvironment()

// 导出初始化方法（供手动初始化使用）
export { initMonacoEnvironment }
