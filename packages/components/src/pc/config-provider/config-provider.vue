<script setup lang="ts">
import type { ThemeConfig } from 'antdv-next'
import type { ConfigProviderProps, ConfigProviderSlots } from './common'
import { getPropertyValue } from '@octopus/utils'
import zhCN from 'antdv-next/locale/zh_CN'
import { ref } from 'vue'
import { defaultConfigProviderProps } from './common'

defineOptions({
  name: 'ConfigProvider',
})

withDefaults(
  defineProps<ConfigProviderProps>(),
  defaultConfigProviderProps,
)

defineSlots<ConfigProviderSlots>()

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
