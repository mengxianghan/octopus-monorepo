import type { OnAppReadyCallback } from '@/types/app'
import { emitter } from '@octopus/utils'
import { useAppStore } from '@/store/app'
import { useUserStore } from '@/store/user'

const EMIT_NAME = 'app:ready'

export function onAppInit() {
  const userStore = useUserStore()
  emitter.emit(
    EMIT_NAME,
    {
      isLogin: userStore.isLogin,
    },
  )
}

export function onAppReady(callback: OnAppReadyCallback) {
  const appStore = useAppStore()

  emitter.once(EMIT_NAME, callback)

  // 如果已经完成了初始化，则直接执行回调
  if (appStore.completed) {
    onAppInit()
  }
}
