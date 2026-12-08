<script setup lang="ts">
import type { TagSelectContext } from '../tag-select/common'
import type { TagSelectItemProps } from './common'
import { useParent } from '@octopus/composables/web'
import { cn } from '@octopus/utils'
import { computed } from 'vue'
import { TAG_SELECT_KEY } from '../tag-select/common'
import { defaultTagSelectItemProps } from './common'

defineOptions({
  name: 'TagSelectItem',
})

const props = withDefaults(defineProps<TagSelectItemProps>(), defaultTagSelectItemProps)

const { parent } = useParent<TagSelectContext>(TAG_SELECT_KEY)

const isActive = computed(() => {
  if (parent?.multiple && Array.isArray(parent.modelValue.value)) {
    return parent.modelValue.value.includes(props.record.value) || (typeof props.record.value === 'undefined' && !parent.modelValue.value?.length && props.record?.unlimited)
  }

  return parent?.modelValue.value === props.record.value
})

function handleClick() {
  parent?.onSelect(props.record.value)
}
</script>

<template>
  <div
    :class="cn(
      'flex h-[var(--ant-control-height)] cursor-pointer items-center rounded-[var(--ant-border-radius-sm)] px-2 transition-colors duration-200',
      isActive ? 'font-medium text-primary' : 'hover:text-primary',
    )"
    @click="handleClick"
  >
    <slot />
  </div>
</template>
