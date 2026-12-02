import { createSSRApp } from 'vue'
import { router } from '@/router'
import { store } from '@/store'
import App from './App.vue'
import '@/styles/index.scss'

export function createApp() {
  const app = createSSRApp(App)

  // uni-vant-router 的 IRouter 实现了 install，但未声明 vue Plugin 类型
  app.use(router as unknown as import('vue').Plugin)
  app.use(store)

  return {
    app,
  }
}
