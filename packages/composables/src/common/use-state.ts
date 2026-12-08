import type { Ref } from 'vue'
import { cloneDeep } from 'lodash-es'
import { ref } from 'vue'

type SetState<T> = (value: T | ((prevState: T) => T)) => void

type UseState<T> = [Ref<T>, SetState<T>, () => void]

export function useState<T>(value: T | (() => T)): UseState<T> {
  const state = ref<T>(typeof value === 'function'
    ? (value as () => T)()
    : value)

  function setState(newValue: T | ((prevState: T) => T)) {
    if (typeof newValue === 'function') {
      state.value = (newValue as (prevState: T) => T)(state.value)
    }
    else {
      state.value = newValue
    }
  }

  const initValue = cloneDeep(state.value)
  function resetState() {
    state.value = cloneDeep(initValue)
  }

  return [state as Ref<T>, setState, resetState]
}
