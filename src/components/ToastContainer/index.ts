// 1. 导入 Vue 组件（保留原始实例，defineExpose 不丢失）
import ToastContainer from './index.vue';
// 2. 默认导出组件
export default ToastContainer;

// 3. 导出所有类型，供外部公用（核心需求！）
// export * from './types';
export type { ToastType, ToastConfig } from './types'
