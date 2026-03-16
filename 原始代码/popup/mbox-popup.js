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

  // 主题切换功能
  function initThemeToggle() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeText = document.getElementById('theme-text');
    const themeIcon = document.querySelector('.theme-icon');

    // 加载保存的主题设置
    chrome.storage.sync.get('theme', function(result) {
      const currentTheme = result.theme || 'light';
      updateThemeUI(currentTheme);
    });

    // 绑定主题切换事件
    themeToggle.addEventListener('click', function() {
      chrome.storage.sync.get('theme', function(result) {
        const currentTheme = result.theme || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        // 保存新主题
        chrome.storage.sync.set({ 'theme': newTheme }, function() {
          updateThemeUI(newTheme);
          // 通知所有页面更新主题
          chrome.runtime.sendMessage({ action: 'updateTheme', theme: newTheme });
        });
      });
    });

    // 更新主题 UI
    function updateThemeUI(theme) {
      if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        themeText.textContent = '浅色模式';
        // 更换为太阳图标
        themeIcon.innerHTML = '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';
      } else {
        document.body.classList.remove('dark-theme');
        themeText.textContent = '深色模式';
        // 更换为月亮图标
        themeIcon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
      }
    }
  }

  // 初始化主题切换
  initThemeToggle();
});