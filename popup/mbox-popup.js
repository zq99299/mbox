document.addEventListener('DOMContentLoaded', function() {
  // 动态生成工具列表
  function generateToolList() {
    const toolList = document.getElementById('tool-list');
    toolList.innerHTML = '';
    
    // 获取工具列表
    const tools = window.toolsManager.getTools();
    
    // 生成工具项
    tools.forEach(tool => {
      const toolItem = document.createElement('div');
      toolItem.className = 'tool-item';
      toolItem.textContent = tool.name;
      toolItem.addEventListener('click', () => {
        chrome.tabs.create({
          url: chrome.runtime.getURL(tool.path)
        });
      });
      toolList.appendChild(toolItem);
    });
  }
  
  // 生成工具列表
  generateToolList();

  // 绑定设置项点击事件
  document.getElementById('setting-item').addEventListener('click', function() {
    chrome.runtime.openOptionsPage();
  });
});