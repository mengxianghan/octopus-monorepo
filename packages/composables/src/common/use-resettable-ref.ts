import type { Ref } from 'vue'
import { cloneDeep } from 'lodash-es'
import { ref } from 'vue'

export function useResettableRef<T>(value: T): readonly [Ref<T>, () => void] {
  const initialValue = cloneDeep(value)

  const state = ref(value) as Ref<T>

  function reset() {
    state.value = cloneDeep(initialValue)
  }

  return [state, reset] as const
}
