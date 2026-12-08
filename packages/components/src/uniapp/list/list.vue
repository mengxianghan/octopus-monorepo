<script lang="ts" setup>
import type { ListEmits, ListProps, ListSlots } from './common'
import { debounce } from '@octopus/utils'
import { cn, getWindowInfo } from '@octopus/utils/uni'
import { nextTick, onMounted, watch } from 'vue'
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

const windowInfo = getWindowInfo()

watch(() => [
  props.finished,
  props.error,
  props.loading,
], debounce(check, 100))

onMounted(() => {
  if (props.immediateCheck) {
    check()
  }
})

function check() {
  nextTick(() => {
    if (props.loading || props.finished || props.disabled || props.error) {
      return
    }

    const query = uni.createSelectorQuery().select(props.container)
    query.boundingClientRect((result) => {
      let nodeInfo: UniApp.NodeInfo = result as UniApp.NodeInfo
      if (!result) {
        return
      }
      if (Array.isArray(result)) {
        nodeInfo = result[0]
      }

      const offset = +props.offset - (nodeInfo.top ?? 0)
      const height = nodeInfo.height ?? 0

      if (height - windowInfo.windowHeight >= offset) {
        return
      }

      emit('update:loading', true)

      if (typeof props.loadData === 'function') {
        props.loadData()
      }
    }).exec()
  })
}

function handleErrorText() {
  emit('update:error', false)
  check()
}

function reachBottom() {
  if (props.loading || props.finished || props.disabled || props.error) {
    return
  }

  emit('update:loading', true)

  if (typeof props.loadData === 'function') {
    props.loadData()
  }
}

defineExpose({
  reachBottom,
})
</script>

<template>
  <view
    :class="cn(
      'list',
      props.classes?.root,
    )"
    :style="props.styles?.root"
  >
    <view
      class="list__content"
      :class="props.classes?.content"
      :style="props.styles?.content"
    >
      <slot />
    </view>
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
  </view>
</template>
