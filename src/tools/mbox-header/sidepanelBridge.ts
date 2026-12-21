// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

/**
 * 工具页 ↔ 侧边栏 存活探测
 *
 * chrome.sidePanel 没有「是否已打开」的查询 API，用 ping/应答判断：
 * 侧边栏页面注册应答，工具页发消息，收到应答即视为已打开
 *
 * @module tools/mbox-header/sidepanelBridge
 */

/** ping 消息类型 */
export const SIDE_PANEL_PING = 'mbox-header:sidepanel-ping';

/**
 * 侧边栏侧：注册 ping 应答
 *
 * 侧边栏关闭时页面被销毁，监听随之消失，ping 自然收不到应答
 */
export const registerSidePanelPing = (): void => {
  chrome.runtime.onMessage.addListener((message: { type?: string } | undefined, _sender, sendResponse) => {
    if (message?.type !== SIDE_PANEL_PING) {
      return false;
    }
    sendResponse(true);
    return false;
  });
};

/**
 * 工具页侧：探测侧边栏是否已打开
 * @returns {Promise<boolean>} true = 已打开
 */
export const probeSidePanel = async (): Promise<boolean> => {
  try {
    return (await chrome.runtime.sendMessage({ type: SIDE_PANEL_PING })) === true;
  } catch {
    // 没有接收方（侧边栏未打开）时 sendMessage 会 reject
    return false;
  }
};
