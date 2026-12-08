<script setup lang="ts">
import type { ActionButtonEmits, ActionButtonProps } from './common'
import { cn } from '@octopus/utils'
import { Divider } from 'antdv-next'
import { defaultActionButtonProps } from './common'

defineOptions({
  name: 'ActionButton',
})

const props = withDefaults(defineProps<ActionButtonProps>(), defaultActionButtonProps)

const emit = defineEmits<ActionButtonEmits>()

function handleClick() {
  if (props.disabled) {
    return
  }
  emit('click')
}

function handleMousedown() {
  if (props.disabled) {
    return
  }
  emit('mousedown')
}
</script>

<template>
  <component
    :is="tag"
    :class="cn(
      'x-action-button relative inline-block min-w-[22px] cursor-pointer rounded-sm text-center text-primary transition-all duration-mid not-last:mr-3',
      divider && 'not-last:mr-6',
      disabled
        ? 'cursor-not-allowed text-disabled'
        : 'hover:text-primary-hover',
      hovered && 'hover:bg-fill-tertiary',
    )"
    @click="handleClick"
    @mousedown="handleMousedown"
  >
    <slot />
    <Divider
      v-if="divider"
      type="vertical"
      class="pointer-events-none absolute right-[-12px] top-0 bottom-0 my-auto"
    />
  </component>
</template>

<style lang="scss" scoped>
// antd 内部 DOM 覆写无法用工具类表达，保留 :deep
.x-action-button {
  &:last-child {
    :deep(.ant-divider) {
      display: none;
    }
  }
}
</style>
