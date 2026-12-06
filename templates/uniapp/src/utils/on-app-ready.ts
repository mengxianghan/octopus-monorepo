import type { OnAppReadyCallback } from '@/types/app'
import { emitter } from '@octopus/utils'
import { useAppStore } from '@/store/app'
import { EMIT_NAME, onAppInit } from './on-app-init'

export function onAppReady(callback: OnAppReadyCallback) {
  const appStore = useAppStore()

  emitter.once(EMIT_NAME, callback)

  // 如果已经完成了初始化，则直接执行回调
  if (appStore.completed) {
    onAppInit()
  }
}
