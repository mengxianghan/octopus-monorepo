<script lang="ts" setup>
import type { ListEmits, ListProps, ListSlots } from './common'
import { useIntersectionObserver } from '@octopus/composables/uniapp'
import { cn, getWindowInfo } from '@octopus/utils/uniapp'
import { uniqueId } from 'lodash-es'
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'
import { defaultListProps } from './common'

defineOptions({
  name: 'List',
  options: {
    virtualHost: true,
  },
})

const props = withDefaults(
  defineProps<ListProps>(),
  defaultListProps,
)

const emit = defineEmits<ListEmits>()

defineSlots<ListSlots>()

const instance = getCurrentInstance()

const sentinelId = uniqueId('list-')
const started = ref(props.immediateCheck)

let requesting = false

const canLoad = computed(() => !props.loading && !props.finished && !props.disabled && !props.error)

useIntersectionObserver(
  (res) => {
    if (res.intersectionRatio > 0) {
      triggerLoad()
    }
  },
  {
    selector: () => `#${sentinelId}`,
    root: () => props.container,
    marginBottom: () => props.offset,
    disabled: () => !started.value || props.finished || props.disabled || props.error,
    thresholds: [0],
    instance,
  },
)

// 外部状态变化视为已启动检测；loading 结束后若哨兵仍在可视区内（首屏未铺满）则续载
watch(
  () => [props.loading, props.finished, props.error] as const,
  ([loading], [prevLoading]) => {
    started.value = true
    if (prevLoading && !loading) {
      requesting = false
      checkSentinel()
    }
  },
)

onMounted(() => {
  // 首屏主动检测一次，避免仅依赖 IntersectionObserver 回调（局部容器在组件外部时可能不触发）
  if (props.immediateCheck) {
    checkSentinel()
  }
})

function doLoad() {
  requesting = true
  emit('update:loading', true)

  if (typeof props.loadData === 'function') {
    props.loadData()
  }
}

function triggerLoad() {
  if (!started.value || !canLoad.value || requesting) {
    return
  }

  doLoad()
}

function isWithinThreshold(rect: UniApp.NodeInfo, containerRect?: UniApp.NodeInfo | null) {
  const viewportBottom = containerRect?.bottom ?? getWindowInfo().windowHeight
  return rect.top != null && rect.top <= viewportBottom + props.offset
}

// 直接查询哨兵最新位置，避免 IntersectionObserver 异步回调尚未更新导致误判
function checkSentinel() {
  nextTick(() => {
    if (!canLoad.value || requesting) {
      return
    }

    const query = uni.createSelectorQuery()
    if (instance?.proxy) {
      query.in(instance.proxy)
    }
    query.select(`#${sentinelId}`).boundingClientRect()
    query.exec(([sentinelRect]: UniApp.NodeInfo[]) => {
      const rect = Array.isArray(sentinelRect) ? sentinelRect[0] : sentinelRect
      if (!rect || !canLoad.value || requesting) {
        return
      }

      if (!props.container) {
        if (isWithinThreshold(rect)) {
          triggerLoad()
        }
        return
      }

      // 外部滚动容器在页面层，需单独用页面作用域查询，不能受组件内 query.in() 限制
      const containerQuery = uni.createSelectorQuery()
      containerQuery.select(props.container!).boundingClientRect()
      containerQuery.exec(([containerRect]: UniApp.NodeInfo[]) => {
        if (!canLoad.value || requesting) {
          return
        }
        const container = Array.isArray(containerRect) ? containerRect[0] : containerRect
        if (isWithinThreshold(rect, container)) {
          triggerLoad()
        }
      })
    })
  })
}

function handleErrorText() {
  if (props.loading || props.finished || props.disabled) {
    return
  }

  started.value = true
  requesting = false
  emit('update:error', false)
  doLoad()
}

function reachBottom() {
  started.value = true
  triggerLoad()
}

defineExpose({
  reachBottom,
})
</script>

<template>
  <view
    :class="cn(props.classes?.root)"
    :style="props.styles?.root"
  >
    <view>
      <slot />
      <template v-if="error">
        <view
          :class="cn(
            'py-3 text-center text-xs leading-6 text-tertiary',
            props.classes?.errorText,
          )"
          @click="handleErrorText"
        >
          <slot name="error">
            {{ errorText }}
          </slot>
        </view>
      </template>
      <template v-if="finished">
        <view
          :class="cn(
            'py-3 text-center text-xs leading-6 text-tertiary',
            props.classes?.finishedText,
          )"
        >
          <template v-if="useFinishedSlot">
            <slot name="finished">
              {{ finishedText }}
            </slot>
          </template>
          <template v-else>
            {{ finishedText }}
          </template>
        </view>
      </template>
      <template v-if="loading">
        <view
          :class="cn(
            'py-3 text-center text-xs leading-6 text-tertiary',
            props.classes?.loadingText,
          )"
        >
          <slot name="loading">
            {{ loadingText }}
          </slot>
        </view>
      </template>
      <!-- 哨兵保留 1px 高度供 IntersectionObserver 观测（0 高度节点在小程序端可能不触发回调），用 -mt-px 抵消自身高度，pointer-events-none 避免遮挡末项点击 -->
      <view
        :id="sentinelId"
        class="pointer-events-none -mt-px h-px w-full"
      />
    </view>
  </view>
</template>
