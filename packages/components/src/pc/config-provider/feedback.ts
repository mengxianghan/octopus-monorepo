import type { App } from 'antdv-next'

/**
 * 全局反馈实例（message / modal / notification）：
 * 由 ConfigProvider 内部 holder 组件挂载时通过 App.useApp 捕获，
 * 供脱离组件树的代码（http 拦截器、store、utils）使用；
 * 实例带 ConfigProvider 上下文（主题 token、locale），优于 antdv-next 静态方法
 */
export type FeedbackInstance = ReturnType<typeof App.useApp>

let feedback: FeedbackInstance | null = null

export function setFeedback(instance: FeedbackInstance): void {
  feedback = instance
}

export function getFeedback(): FeedbackInstance {
  if (!feedback)
    throw new Error('[ConfigProvider] feedback 未初始化：请确保应用根节点已挂载 ConfigProvider 且未关闭 app 配置')
  return feedback
}

// 惰性转发到 App.useApp 实例：模块顶层可安全 import，调用时才解析真实实例（此时应用已挂载）
function createDelegator<K extends keyof FeedbackInstance>(key: K): FeedbackInstance[K] {
  return new Proxy({} as FeedbackInstance[K], {
    get(_, prop) {
      const target = getFeedback()[key] as Record<PropertyKey, unknown>
      const value = Reflect.get(target, prop)
      return typeof value === 'function'
        ? value.bind(target)
        : value
    },
  })
}

export const message = createDelegator('message')
export const modal = createDelegator('modal')
export const notification = createDelegator('notification')
