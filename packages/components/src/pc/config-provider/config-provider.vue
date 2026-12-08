<script setup lang="ts">
import type { ThemeConfig } from 'antdv-next'
import type { Slots } from 'vue'
import type { ConfigProviderProps, ConfigProviderSlots } from './common'
import { getPropertyValue } from '@octopus/utils'
import { App as AApp, ConfigProvider as AConfigProvider, StyleProvider as AStyleProvider } from 'antdv-next'
import zhCN from 'antdv-next/locale/zh_CN'
import { merge } from 'lodash-es'
import { computed, defineComponent, Fragment, getCurrentInstance, h, useAttrs } from 'vue'
import { setAppContext } from '../../common/app-context'
import { defaultConfigProviderProps } from './common'
import { setFeedback } from './feedback'

defineOptions({
  name: 'ConfigProvider',
  // antd 原生配置统一经 mergedConfig 渲染（useAttrs 收取），不自动 fallthrough
  inheritAttrs: false,
})

const props = withDefaults(
  defineProps<ConfigProviderProps>(),
  defaultConfigProviderProps,
)

defineSlots<ConfigProviderSlots>()

// antd 原生配置（locale/select/componentSize/renderEmpty 等）以透传属性写在组件标签上，经此收取
const attrs = useAttrs()

// 捕获应用 AppContext，供脱离组件树的函数式 API（showXxx 静态调用）兜底使用
const instance = getCurrentInstance()
if (instance)
  setAppContext(instance.appContext)

// 捕获 App.useApp 反馈实例（message/modal/notification），供脱离组件树的全局调用
// （http 拦截器、store 等，经 @octopus/components/pc 导出的同名代理访问）；
// App.useApp 必须位于 <a-app> 之下，自身 setup 在其上方，故以无渲染 holder 挂在 AppWrapper 内部
const FeedbackHolder = defineComponent({
  name: 'FeedbackHolder',
  setup() {
    setFeedback(AApp.useApp())
    return () => null
  },
})

// 默认主题：colorPrimary/link 三件套从根元素 CSS 变量读取（variables.css / tailwind.css 为唯一颜色源）
const defaultThemeConfig: ThemeConfig = {
  token: {
    colorPrimary: getPropertyValue('--color-primary'),
    colorLink: getPropertyValue('--color-link'),
    colorLinkHover: getPropertyValue('--color-link-hover'),
    colorLinkActive: getPropertyValue('--color-link-active'),
    borderRadius: 4,
  },
  components: {
    Card: {
      headerPadding: 16,
      bodyPadding: 16,
    },
  },
}

// 合并优先级：默认 locale < 透传属性（attrs，含 antd 原生配置）< themeConfig 派生主题
const mergedConfig = computed<Record<string, any>>(() =>
  merge(
    {},
    { locale: zhCN },
    attrs,
    {
      theme: merge({}, defaultThemeConfig, props.themeConfig),
    },
  ),
)

// 内层包裹开关：false 关闭；true 用默认 props；对象透传为对应组件的 props
const styleProviderBind = computed<Record<string, any> | null>(() => {
  if (props.styleProvider === false) {
    return null
  }
  return {
    layer: true,
    ...(typeof props.styleProvider === 'object'
      ? props.styleProvider
      : {}),
  }
})

const appBind = computed<Record<string, any> | null>(() => {
  if (props.app === false) {
    return null
  }
  return typeof props.app === 'object'
    ? props.app
    : {}
})

// 条件包裹器：关闭时原样渲染插槽内容，避免模板按开关组合重复嵌套
function createWrapper(bind: typeof styleProviderBind, inner: unknown) {
  return (_: unknown, { slots }: { slots: Slots }) =>
    bind.value
      ? h(inner as any, bind.value, slots)
      : h(Fragment, null, slots.default?.())
}

const StyleProviderWrapper = createWrapper(styleProviderBind, AStyleProvider)
const AppWrapper = createWrapper(appBind, AApp)
</script>

<template>
  <!-- 包内组件必须显式导入 antd 组件：宿主应用的自动导入 resolver 不转换 node_modules 内模板 -->
  <StyleProviderWrapper>
    <AConfigProvider v-bind="mergedConfig">
      <AppWrapper>
        <!-- app 配置关闭时无 <a-app> 祖先，FeedbackHolder 不可用 -->
        <FeedbackHolder v-if="appBind" />
        <slot />
      </AppWrapper>
    </AConfigProvider>
  </StyleProviderWrapper>
</template>

<style scoped lang="scss">

</style>
