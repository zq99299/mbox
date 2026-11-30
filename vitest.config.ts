/**
 * Vitest 测试配置
 *
 * 框架选型：与 Extension.js 官方测试栈一致（vitest run）。
 * - environment: happy-dom，纯逻辑测试与组件测试通用
 * - plugin-vue: 使 Vitest 能编译 .vue 单文件组件
 * - include: 仅收集 src 下的测试（Extension.js 的 E2E 脚手架 template.spec.ts 已删除）
 */
import { defineConfig } from 'vitest/config';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.spec.ts']
  }
});
