<script setup lang="ts">
import type { ThemeConfig } from 'antdv-next'
import type { ConfigProviderProps, ConfigProviderSlots } from './common'
import { getPropertyValue } from '@octopus/utils'
import zhCN from 'antdv-next/locale/zh_CN'
import { getCurrentInstance, ref } from 'vue'
import { setAppContext } from '../../common/app-context'
import { defaultConfigProviderProps } from './common'

defineOptions({
  name: 'ConfigProvider',
})

withDefaults(
  defineProps<ConfigProviderProps>(),
  defaultConfigProviderProps,
)

defineSlots<ConfigProviderSlots>()

// 捕获应用 AppContext，供脱离组件树的函数式 API（showXxx 静态调用）兜底使用
const instance = getCurrentInstance()
if (instance)
  setAppContext(instance.appContext)

const themeConfig = ref<ThemeConfig>({
  token: {
    colorPrimary: getPropertyValue('--color-primary'),
    borderRadius: 4,
  },
})
</script>

<template>
  <a-config-provider
    :locale="zhCN"
    :theme="themeConfig"
  >
    <slot />
  </a-config-provider>
</template>

<style scoped lang="scss">

</style>
