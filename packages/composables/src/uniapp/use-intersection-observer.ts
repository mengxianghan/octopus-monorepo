import type {
  ComponentInternalInstance,
  MaybeRefOrGetter,
} from 'vue'

import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  toValue,
  watch,
} from 'vue'

export interface IntersectionObserverOptions {
  root?: MaybeRefOrGetter<string | undefined>
  selector?: MaybeRefOrGetter<string | undefined>
  marginTop?: MaybeRefOrGetter<number | undefined>
  marginBottom?: MaybeRefOrGetter<number | undefined>
  disabled?: MaybeRefOrGetter<boolean | undefined>
  thresholds?: number[]
  initialRatio?: number
  observeAll?: boolean
  instance?: ComponentInternalInstance | null
}

/**
 * uniapp 交叉观察器封装：监听选择器相对视口/父节点的可见性变化
 * @param callback 观察回调，参数为 UniApp.ObserveResult
 * @param options 观察配置；selector / disabled 等变化时自动重建，挂载前不会创建
 */
export function useIntersectionObserver(
  callback: (result: UniApp.ObserveResult) => void,
  options: IntersectionObserverOptions = {},
) {
  const instance = getCurrentInstance()

  let observer: UniApp.IntersectionObserver | null = null
  let mounted = false

  const selector = computed(() => toValue(options.selector))
  const root = computed(() => toValue(options.root))
  const marginTop = computed(() => toValue(options.marginTop) || 0)
  const marginBottom = computed(() => toValue(options.marginBottom) || 0)
  const disabled = computed(() => toValue(options.disabled))

  const disconnect = () => {
    observer?.disconnect()
    observer = null
  }

  const createObserver = () => {
    if (!selector.value || disabled.value) {
      return
    }

    disconnect()

    observer = uni.createIntersectionObserver(
      options.instance?.proxy || instance?.proxy,
      {
        thresholds: options.thresholds,
        initialRatio: options.initialRatio,
        observeAll: options.observeAll,
      },
    )

    if (root.value) {
      observer.relativeTo(root.value, {
        top: marginTop.value,
        bottom: marginBottom.value,
      })
    }
    else {
      observer.relativeToViewport({
        top: marginTop.value,
        bottom: marginBottom.value,
      })
    }

    observer.observe(selector.value, callback)
  }

  const recreate = () => {
    disconnect()
    createObserver()
  }

  watch([selector, root, marginTop, marginBottom, disabled], () => {
    if (mounted) {
      recreate()
    }
  })

  onMounted(() => {
    mounted = true
    createObserver()
  })

  onBeforeUnmount(() => {
    mounted = false
    disconnect()
  })

  return {
    recreate,
    disconnect,
  }
}
