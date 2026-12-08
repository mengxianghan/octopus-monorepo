import type { AppContext } from 'vue'

/**
 * 应用级 AppContext 兜底（对齐 antdv-next ConfigProvider 的 appContext 机制）：
 * 由应用入口处调用 setAppContext 捕获当前应用的 AppContext，
 * 供脱离组件树的函数式 API（Xxx.confirm 静态调用）渲染时挂到 vnode 上，
 * 使其能解析 app 的全局组件、插件与 globalProperties
 */
let appContext: AppContext | null = null

export function setAppContext(context: AppContext): void {
  appContext = context
}

export function getAppContext(): AppContext | null {
  return appContext
}
