// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (c) 2026 mrcode

// ==============================================
// 【企业级原生Console拦截器】
// 功能：拦截所有日志 + 按环境开关 + 100%保留真实行号
// 适配：Vue3 / 原生JS / Chrome 插件 extension.js
// ==============================================
(function overrideConsole() {
  // 1. 自动判断环境（Chrome插件专用：本地开发=打印，线上=关闭）
  const IS_PROD = !!('update_url' in (chrome?.runtime?.getManifest() || {}));
  // const IS_PROD = true;

  // 2. 定义需要拦截的日志方法
  const methods = ['log', 'debug', 'info', 'warn'] as const;

  // 3. 遍历重写原生方法（核心：用 bind 保留行号）
  methods.forEach(method => {
    // 保存原生方法
    const originalMethod = console[method];
    
    // 重写：生产环境直接空函数，开发环境用原生方法（bind保行号）
    console[method] = IS_PROD 
      ? () => {} // 生产：关闭日志
      : originalMethod.bind(console); // 开发：原生执行，保留行号！
  });

  // 4. 错误日志永远保留（线上排查必备）
  // console.error 不做任何修改
})();