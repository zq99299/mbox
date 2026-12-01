/**
 * JSON 工具类型定义
 * 定义 JSON 格式化工具相关的 TypeScript 接口
 */

/**
 * UI 设置接口
 * 定义 UI 设置的数据结构
 */
export interface UiSettings {
  /**
   * 缩进大小
   */
  indent: number;
  /**
   * 是否显示标识线
   */
  showLine: boolean;
  /**
   * 是否显示行号
   */
  showLineNumber: boolean;
  /**
   * 是否显示图标
   */
  showIcon: boolean;
  /**
   * 是否显示双引号
   */
  showDoubleQuotes: boolean;
  /**
   * 折叠时显示长度
   */
  showLength: boolean;
  /**
   * 是否可点击链接
   */
  clickableLinks: boolean;
  /**
   * 默认展开深度
   */
  deep: number;
  /**
   * 是否无限深度
   */
  deepInfinity: boolean;
  /**
   * 自动折叠阈值
   */
  collapsedNodeLength: number;
  /**
   * 是否无限折叠阈值
   */
  collapsedNodeLengthInfinity: boolean;
  /**
   * 点击括号折叠
   */
  collapsedOnClickBrackets: boolean;
  /**
   * 是否启用虚拟滚动
   */
  virtual: boolean;
  /**
   * 容器高度
   */
  height: number;
  /**
   * 节点高度
   */
  itemHeight: number;
  /**
   * 是否动态高度
   */
  dynamicHeight: boolean;
  /**
   * 智能模式面板高度
   */
  smartHeight: number;
  /**
   * 主题色
   */
  theme: 'light' | 'dark';
  /**
   * 是否自动去掉转义
   */
  autoUnescape: boolean;
  /**
   * 是否支持可编辑
   */
  editable: boolean;
  /**
   * 触发编辑时机
   */
  editableTrigger: 'click' | 'dblclick' | 'custom';
  /**
   * 默认模式
   */
  defaultMode: JsonToolMode;
  /**
   * 设置数据结构版本号，用于自动迁移
   */
  _schemaVersion: number;
}

/**
 * 模型值接口
 * 定义模型值的数据结构（用于 vue-json-pretty 组件）
 */
export interface ModelValue {
  /**
   * 缩进大小
   */
  indent: number;
  /**
   * 是否显示标识线
   */
  showLine: boolean;
  /**
   * 是否显示行号
   */
  showLineNumber: boolean;
  /**
   * 是否显示图标
   */
  showIcon: boolean;
  /**
   * 是否显示双引号
   */
  showDoubleQuotes: boolean;
  /**
   * 折叠时显示长度
   */
  showLength: boolean;
  /**
   * 是否可点击链接
   */
  clickableLinks: boolean;
  /**
   * 默认展开深度（Infinity 表示无限）
   */
  deep: number;
  /**
   * 自动折叠阈值（Infinity 表示无限）
   */
  collapsedNodeLength: number;
  /**
   * 点击括号折叠
   */
  collapsedOnClickBrackets: boolean;
  /**
   * 是否启用虚拟滚动
   */
  virtual: boolean;
  /**
   * 容器高度
   */
  height: number;
  /**
   * 节点高度
   */
  itemHeight: number;
  /**
   * 是否动态高度
   */
  dynamicHeight: boolean;
  /**
   * 智能模式面板高度
   */
  smartHeight: number;
  /**
   * 主题色
   */
  theme: 'light' | 'dark';
  /**
   * 是否自动去掉转义
   */
  autoUnescape: boolean;
  /**
   * 是否支持可编辑
   */
  editable: boolean;
  /**
   * 触发编辑时机
   */
  editableTrigger: 'click' | 'dblclick' | 'custom';
  /**
   * 默认模式
   */
  defaultMode: JsonToolMode;
}

/**
 * 排序方式类型
 */
export type SortOrder = 'default' | 'asc' | 'desc';

/**
 * JSON 工具模式类型
 */
export type JsonToolMode = 'standard' | 'smart';

/**
 * 从日志中提取的 JSON 结果接口
 */
export interface ExtractedJson {
  /**
   * 提取的 JSON 字符串
   */
  json: string;
  /**
   * 关联的键名（从 xxx=JSON 模式中提取，如"请求"、"用户上下文"）
   */
  key?: string;
  /**
   * JSON 在原文中的起始位置
   */
  startIndex: number;
  /**
   * JSON 在原文中的结束位置
   */
  endIndex: number;
}

/**
 * JSON 节点数据接口
 */
export interface JsonNode {
  /**
   * 节点路径
   */
  path: string;
  /**
   * 节点键名
   */
  key?: string;
  /**
   * 节点内容
   */
  content: unknown;
  /**
   * 节点类型
   */
  type?: string;
}

/**
 * 历史记录接口
 * 定义历史记录的数据结构
 */
export interface HistoryRecord {
  /**
   * 唯一ID（时间戳+随机数）
   */
  id: string;
  /**
   * 用户自定义名称（可选，用于重命名功能）
   */
  name?: string;
  /**
   * 完整JSON数据（保持原始数据）
   */
  data: string;
  /**
   * 预览文本（前100字符）
   */
  preview: string;
  /**
   * 内容哈希（用于去重和更新判断）
   */
  contentHash: string;
  /**
   * 首次创建时间戳
   */
  createdAt: number;
  /**
   * 最近使用时间戳
   */
  lastUsedAt: number;
  /**
   * 使用次数
   */
  useCount: number;
  /**
   * 数据大小（字节）
   */
  dataSize: number;
}

/**
 * 收藏记录接口
 * 定义收藏记录的数据结构
 */
export interface FavoriteRecord {
  /**
   * 唯一ID
   */
  id: string;
  /**
   * 用户自定义名称
   */
  name: string;
  /**
   * 完整JSON数据（保持原始数据）
   */
  data: string;
  /**
   * 预览文本
   */
  preview: string;
  /**
   * 内容哈希（用于去重和更新判断）
   */
  contentHash: string;
  /**
   * 首次收藏时间戳
   */
  createdAt: number;
  /**
   * 最近使用时间戳
   */
  lastUsedAt: number;
  /**
   * 使用次数
   */
  useCount: number;
  /**
   * 数据大小（字节）
   */
  dataSize: number;
}

/**
 * 历史记录配置常量
 * 定义历史记录和收藏功能的可调参数
 */
export const HISTORY_CONFIG = {
  /**
   * 最大历史记录数
   */
  MAX_HISTORY_RECORDS: 30,
  /**
   * 最大收藏记录数
   */
  MAX_FAVORITE_RECORDS: 50,
  /**
   * 最大数据大小（512KB）
   */
  MAX_DATA_SIZE: 512 * 1024,
  /**
   * 同一数据重复保存的节流窗口（毫秒）
   * 窗口内重复格式化同一份数据不再触发状态变更与存储写入
   */
  SAVE_THROTTLE_MS: 2000,
} as const;

/**
 * 标准化JSON字符串
 * 用于去除空白字符以实现去重
 * @param jsonStr - 原始JSON字符串
 * @returns 标准化后的JSON字符串
 */
export const normalizeJson = (jsonStr: string): string => {
  try {
    const parsed = JSON.parse(jsonStr);
    return JSON.stringify(parsed);
  } catch {
    return jsonStr.trim();
  }
};

/**
 * 生成预览文本
 * 截取指定长度的字符串作为预览
 * @param data - 原始数据字符串
 * @param maxLength - 最大长度，默认为100
 * @returns 预览文本
 */
export const generatePreview = (data: string, maxLength: number = 100): string => {
  if (data.length <= maxLength) return data;
  return data.substring(0, maxLength) + '...';
};

/**
 * 生成唯一记录ID
 * 基于时间戳和随机数生成唯一标识符
 * @returns 唯一ID字符串
 */
export const generateRecordId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};

/**
 * 深度排序对象（递归处理嵌套结构）
 * 仅用于生成哈希，不影响原始数据存储
 * @param obj - 要排序的对象
 * @returns 排序后的对象
 */
export const deepSort = (obj: unknown): unknown => {
  if (Array.isArray(obj)) {
    return obj.map(deepSort).sort((a, b) => {
      const strA = JSON.stringify(a);
      const strB = JSON.stringify(b);
      return strA.localeCompare(strB);
    });
  }
  if (obj !== null && typeof obj === 'object') {
    const sorted: Record<string, unknown> = {};
    Object.keys(obj as object)
      .sort()
      .forEach(key => {
        sorted[key] = deepSort((obj as Record<string, unknown>)[key]);
      });
    return sorted;
  }
  return obj;
};

/**
 * 生成内容哈希
 * 用于唯一标识和去重判断
 * @param data - JSON数据字符串
 * @returns 内容哈希字符串
 */
export const generateContentHash = (data: string): string => {
  try {
    const parsed = JSON.parse(data);
    const sorted = deepSort(parsed);
    const normalized = JSON.stringify(sorted);
    let hash = 0;
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  } catch {
    return `raw_${data.length}_${data.substring(0, 50).length}`;
  }
};
