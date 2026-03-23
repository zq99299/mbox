/**
 * UI 设置默认值
 * 用于 SettingsPanel 组件的内部状态管理
 * 不包含 Infinity 值，使用 deepInfinity 和 collapsedNodeLengthInfinity 标识
 */
const DEFAULT_UI_SETTINGS = {
  indent: 2, // JSON 缩进空格数
  showLine: true, // 是否显示缩进标识线
  showLineNumber: true, // 是否显示行号
  showIcon: true, // 是否显示节点类型图标
  showDoubleQuotes: true, // 是否显示字符串的双引号
  showLength: true, // 折叠时是否显示数组/对象长度
  clickableLinks: true, // 是否可点击 URL 链接
  deep: 3, // 默认展开深度（非无限时）
  deepInfinity: false, // 是否无限展开深度
  collapsedNodeLength: 100, // 折叠节点长度阈值（非无限时）
  collapsedNodeLengthInfinity: true, // 是否无限折叠节点长度
  collapsedOnClickBrackets: true, // 是否点击括号折叠节点
  virtual: true, // 是否启用虚拟滚动
  height: 600, // 虚拟滚动容器高度
  itemHeight: 20, // 虚拟滚动节点高度
  dynamicHeight: true, // 是否动态计算节点高度
  theme: 'light', // 主题：light 或 dark
  editable: false, // 是否支持编辑节点
  editableTrigger: 'click', // 编辑触发方式：click 或 dblclick
  autoUnescape: true // 是否自动去掉转义字符
};

/**
 * 模型值默认值
 * 用于 JsonFormatApp 组件和 vue-json-pretty 组件
 * 包含 Infinity 值用于表示无限
 */
const DEFAULT_MODEL_VALUE = {
  indent: 2, // JSON 缩进空格数
  showLine: true, // 是否显示缩进标识线
  showLineNumber: true, // 是否显示行号
  showIcon: true, // 是否显示节点类型图标
  showDoubleQuotes: true, // 是否显示字符串的双引号
  showLength: true, // 折叠时是否显示数组/对象长度
  clickableLinks: true, // 是否可点击 URL 链接
  deep: Infinity, // 默认展开深度（Infinity 表示无限）
  collapsedNodeLength: Infinity, // 折叠节点长度阈值（Infinity 表示无限）
  collapsedOnClickBrackets: true, // 是否点击括号折叠节点
  virtual: true, // 是否启用虚拟滚动
  height: 600, // 虚拟滚动容器高度
  itemHeight: 20, // 虚拟滚动节点高度
  dynamicHeight: true, // 是否动态计算节点高度
  theme: 'light', // 主题：light 或 dark
  editable: false, // 是否支持编辑节点
  editableTrigger: 'click', // 编辑触发方式：click 或 dblclick
  autoUnescape: true // 是否自动去掉转义字符
};

/**
 * 将 UI 设置转换为模型值
 * @param {Object} uiSettings - UI 设置对象（不包含 Infinity）
 * @returns {Object} 模型值对象（包含 Infinity）
 */
export function uiSettingsToModelValue(uiSettings) {
  return {
    indent: uiSettings.indent ?? DEFAULT_UI_SETTINGS.indent,
    showLine: uiSettings.showLine ?? DEFAULT_UI_SETTINGS.showLine,
    showLineNumber: uiSettings.showLineNumber ?? DEFAULT_UI_SETTINGS.showLineNumber,
    showIcon: uiSettings.showIcon ?? DEFAULT_UI_SETTINGS.showIcon,
    showDoubleQuotes: uiSettings.showDoubleQuotes ?? DEFAULT_UI_SETTINGS.showDoubleQuotes,
    showLength: uiSettings.showLength ?? DEFAULT_UI_SETTINGS.showLength,
    clickableLinks: uiSettings.clickableLinks ?? DEFAULT_UI_SETTINGS.clickableLinks,
    deep: uiSettings.deepInfinity ? Infinity : (uiSettings.deep ?? DEFAULT_UI_SETTINGS.deep),
    collapsedNodeLength: uiSettings.collapsedNodeLengthInfinity ? Infinity : (uiSettings.collapsedNodeLength ?? DEFAULT_UI_SETTINGS.collapsedNodeLength),
    collapsedOnClickBrackets: uiSettings.collapsedOnClickBrackets ?? DEFAULT_UI_SETTINGS.collapsedOnClickBrackets,
    virtual: uiSettings.virtual ?? DEFAULT_UI_SETTINGS.virtual,
    height: uiSettings.height ?? DEFAULT_UI_SETTINGS.height,
    itemHeight: uiSettings.itemHeight ?? DEFAULT_UI_SETTINGS.itemHeight,
    dynamicHeight: uiSettings.dynamicHeight ?? DEFAULT_UI_SETTINGS.dynamicHeight,
    theme: uiSettings.theme ?? DEFAULT_UI_SETTINGS.theme,
    editable: uiSettings.editable ?? DEFAULT_UI_SETTINGS.editable,
    editableTrigger: uiSettings.editableTrigger ?? DEFAULT_UI_SETTINGS.editableTrigger,
    autoUnescape: uiSettings.autoUnescape ?? DEFAULT_UI_SETTINGS.autoUnescape
  };
}

/**
 * 将模型值转换为 UI 设置
 * @param {Object} modelValue - 模型值对象（可能包含 Infinity）
 * @returns {Object} UI 设置对象（不包含 Infinity）
 */
export function modelValueToUiSettings(modelValue) {
  return {
    indent: modelValue.indent ?? DEFAULT_MODEL_VALUE.indent,
    showLine: modelValue.showLine ?? DEFAULT_MODEL_VALUE.showLine,
    showLineNumber: modelValue.showLineNumber ?? DEFAULT_MODEL_VALUE.showLineNumber,
    showIcon: modelValue.showIcon ?? DEFAULT_MODEL_VALUE.showIcon,
    showDoubleQuotes: modelValue.showDoubleQuotes ?? DEFAULT_MODEL_VALUE.showDoubleQuotes,
    showLength: modelValue.showLength ?? DEFAULT_MODEL_VALUE.showLength,
    clickableLinks: modelValue.clickableLinks ?? DEFAULT_MODEL_VALUE.clickableLinks,
    deep: modelValue.deep === Infinity ? DEFAULT_UI_SETTINGS.deep : (modelValue.deep ?? DEFAULT_MODEL_VALUE.deep),
    deepInfinity: modelValue.deep === Infinity,
    collapsedNodeLength: modelValue.collapsedNodeLength === Infinity ? DEFAULT_UI_SETTINGS.collapsedNodeLength : (modelValue.collapsedNodeLength ?? DEFAULT_MODEL_VALUE.collapsedNodeLength),
    collapsedNodeLengthInfinity: modelValue.collapsedNodeLength === Infinity,
    collapsedOnClickBrackets: modelValue.collapsedOnClickBrackets ?? DEFAULT_MODEL_VALUE.collapsedOnClickBrackets,
    virtual: modelValue.virtual ?? DEFAULT_MODEL_VALUE.virtual,
    height: modelValue.height ?? DEFAULT_MODEL_VALUE.height,
    itemHeight: modelValue.itemHeight ?? DEFAULT_MODEL_VALUE.itemHeight,
    dynamicHeight: modelValue.dynamicHeight ?? DEFAULT_MODEL_VALUE.dynamicHeight,
    theme: modelValue.theme ?? DEFAULT_MODEL_VALUE.theme,
    editable: modelValue.editable ?? DEFAULT_MODEL_VALUE.editable,
    editableTrigger: modelValue.editableTrigger ?? DEFAULT_MODEL_VALUE.editableTrigger,
    autoUnescape: modelValue.autoUnescape ?? DEFAULT_MODEL_VALUE.autoUnescape
  };
}

/**
 * 获取 UI 设置默认值
 * @returns {Object} UI 设置默认值的副本
 */
export function getDefaultUiSettings() {
  return { ...DEFAULT_UI_SETTINGS };
}

/**
 * 获取模型值默认值
 * @returns {Object} 模型值默认值的副本
 */
export function getDefaultModelValue() {
  return { ...DEFAULT_MODEL_VALUE };
}
