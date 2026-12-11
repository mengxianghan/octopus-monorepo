import type { Ref } from 'vue'
import { unref, watch } from 'vue'

export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  listener: (event: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): Function

export function useEventListener<K extends keyof HTMLElementEventMap>(
  target: Ref<HTMLElement> | HTMLElement,
  type: K,
  listener: (event: HTMLElementEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
): Function

export function useEventListener(...args: any[]): Function {
  const target = typeof args[0] === 'string'
    ? window
    : args.shift()

  return watch(
    () => unref(target),
    (element, _, onCleanup) => {
      if (!element)
        return

      element.addEventListener(...args)

      onCleanup(() => {
        element.removeEventListener(...args)
      })
    },
    {
      immediate: true,
    },
  )
}
