import { cloneDeep } from 'lodash-es'
import { reactive } from 'vue'

export function useResettableReactive<T extends object>(value: T): readonly [T, () => void] {
  const initialValue = cloneDeep(value)

  const state = reactive(value) as T

  function reset() {
    const snapshot = cloneDeep(initialValue)
    // 移除初始快照之外后加的键，保证与 useResettableRef 的深还原语义一致
    for (const key of Object.keys(state)) {
      if (!(key in snapshot)) {
        delete state[key]
      }
    }
    Object.assign(state, snapshot)
  }

  return [state, reset] as const
}
