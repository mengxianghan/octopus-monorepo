<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { FilterFormItemProps } from './common'
import { addUnit, isDef } from '@octopus/utils'
import { FormItem as AFormItem } from 'antdv-next'
import { computed, h, inject } from 'vue'
import { filterFormContextKey } from '../filter-form/common'
import { defaultFilterFormItemProps } from './common'

defineOptions({
  name: 'FilterFormItem',
})

const props = withDefaults(
  defineProps<FilterFormItemProps>(),
  defaultFilterFormItemProps,
)

const filterFormContext = inject(filterFormContextKey, null)

const styles = computed(() => {
  const labelWidth = filterFormContext?.props.labelWidth || props.labelWidth
  const label: CSSProperties = {}

  if (isDef(labelWidth)) {
    label.width = addUnit(labelWidth)
  }

  return {
    label,
  }
})
</script>

<template>
  <component
    :is="h(
      AFormItem,
      {
        class: 'x-filter-form-item',
        style: styles,
        ...$attrs,
        ...props,
      },
      $slots,
    )"
  />
</template>

<style scoped lang="scss">
.x-filter-form-item {
  :deep() {
    .ant-form-item-label {
      margin-bottom: 0;
    }

    // antdv-next 缺陷：FormItem marginBottom 初始为 undefined（React 原版为 null），
    // 导致无错误/无 extra 时也恒渲染空的 .ant-form-item-additional 节点，这里仅在容器无内容时隐藏
    .ant-form-item-additional {
      display: none;
    }
  }
}
</style>
