import { emitter } from '@octopus/utils'
import { useUserStore } from '@/store/user'

export const EMIT_NAME = 'app:ready'

export function onAppInit() {
  const userStore = useUserStore()
  emitter.emit(
    EMIT_NAME,
    {
      isLogin: userStore.isLogin,
    },
  )
}
