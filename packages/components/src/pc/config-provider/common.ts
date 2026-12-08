import type { App, StyleProvider, ThemeConfig } from 'antdv-next'

export type ConfigProviderInstance = InstanceType<typeof import('./config-provider.vue')['default']>

/** StyleProvider 的 props（antdv-next 未导出对应类型，从组件实例推导） */
export type StyleProviderProps = InstanceType<typeof StyleProvider>['$props']

/** App 的 props（antdv-next 未导出对应类型，从组件实例推导） */
export type AppProps = InstanceType<typeof App>['$props']

export interface ConfigProviderProps {
  /**
   * 主题覆盖：深度合并到默认主题之上
   *（默认 token：colorPrimary/link 三件套从根元素 CSS 变量读取，borderRadius 4；
   * 命名沿用各应用本地组件的 themeConfig，区别于 antd 原生 theme 属性）
   */
  themeConfig?: ThemeConfig
  /**
   * 是否以 StyleProvider 包裹（antd 注入样式进入 @layer，避免未分层样式覆盖组件样式）
   * - false：关闭
   * - true：开启默认配置（layer）
   * - 对象：开启并将对象透传为 StyleProvider 的 props（浅合并到默认配置之上）
   */
  styleProvider?: boolean | StyleProviderProps
  /**
   * 是否以 App 包裹（提供 App.useApp() 上下文，message/notification/modal 实例可用）
   * - false：关闭
   * - true：开启
   * - 对象：开启并将对象透传为 App 的 props
   */
  app?: boolean | AppProps
}

export interface ConfigProviderSlots {
  default: () => void
}

export const defaultConfigProviderProps = {
  styleProvider: true,
  app: true,
}
