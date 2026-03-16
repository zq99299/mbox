// 安装插件时创建右键菜单（带mbox标识）
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "mbox-json-format",
    title: "mbox - 格式化选中的JSON",
    contexts: ["selection"]
  });
});

// 监听右键菜单点击
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "mbox-json-format") {
    // 打开JSON工具并传入选中的文本
    chrome.tabs.create({
      url: chrome.runtime.getURL("tools/mbox-json/index.html?data=" + encodeURIComponent(info.selectionText))
    });
  }
});