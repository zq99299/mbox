// mbox 工具管理模块
const toolsManager = {
  // 工具列表
  tools: [],

  // 注册工具
  registerTool(tool) {
    if (!tool.id || !tool.name || !tool.path) {
      console.error('工具注册失败：缺少必要参数');
      return false;
    }

    // 检查工具ID是否符合mbox-*命名规范
    if (!tool.id.startsWith('mbox-')) {
      console.error('工具注册失败：工具ID必须以mbox-开头');
      return false;
    }

    // 检查工具是否已存在
    const existingTool = this.tools.find(t => t.id === tool.id);
    if (existingTool) {
      console.error('工具注册失败：工具ID已存在');
      return false;
    }

    // 添加工具到列表
    this.tools.push(tool);
    console.log(`工具注册成功：${tool.name} (${tool.id})`);
    return true;
  },

  // 获取工具列表
  getTools() {
    return this.tools;
  },

  // 根据ID获取工具
  getToolById(id) {
    return this.tools.find(tool => tool.id === id);
  },

  // 初始化工具
  init() {
    // 注册默认工具
    this.registerTool({
      id: 'mbox-json',
      name: 'JSON格式化',
      path: 'tools/mbox-json/index.html',
      description: '高性能JSON格式化工具，支持语法高亮和错误检测'
    });

    this.registerTool({
      id: 'mbox-json-compare',
      name: 'JSON对比',
      path: 'tools/mbox-json-compare/index.html',
      description: '智能对比JSON数据，高亮显示差异'
    });

    console.log('mbox 工具管理器初始化完成，已注册', this.tools.length, '个工具');
  }
};

// 导出工具管理器
toolsManager.init();
if (typeof module !== 'undefined' && module.exports) {
  module.exports = toolsManager;
} else if (typeof window !== 'undefined') {
  window.toolsManager = toolsManager;
}