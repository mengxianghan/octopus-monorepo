import type { VNodeChild } from 'vue'
import { ConfigProvider } from 'antdv-next'
import { h } from 'vue'
import ConfigProviderComponent from './config-provider.vue'

type HolderRender = NonNullable<Parameters<typeof ConfigProvider.config>[0]['holderRender']>

ConfigProvider.config({
  holderRender: ((children: VNodeChild) =>
    h(
      ConfigProviderComponent,
      null,
      {
        default: () => children,
      },
    )) as unknown as HolderRender,
})
