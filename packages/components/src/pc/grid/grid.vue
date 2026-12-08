<script setup lang="ts">
import type { ComponentPublicInstance } from 'vue'
import type { GridItemExposed, GridItemProps } from '../grid-item/common'
import type { GridContext, GridProps } from './common'
import { useChildren } from '@octopus/composables/web'
import { addUnit, isObject } from '@octopus/utils'
import { theme } from 'antdv-next'
import { computed, onBeforeUnmount, ref, watchEffect } from 'vue'
import { defaultGridProps, GRID_KEY } from './common'

defineOptions({
  name: 'Grid',
})

const props = withDefaults(defineProps<GridProps>(), defaultGridProps)

const { token } = theme.useToken()
const { linkChildren, children } = useChildren<GridItemExposed & ComponentPublicInstance<GridItemProps>, GridContext>(GRID_KEY)

const curColumns = ref()

const gutterComputed = computed(() => (Array.isArray(props.gutter)
  ? props.gutter
  : [props.gutter]))
const columnGapComputed = computed(() => gutterComputed.value?.[0] ?? 0)
const rowGapComputed = computed(() => gutterComputed.value?.[1] ?? 0)
const styleComputed = computed(() => {
  return {
    gridTemplateColumns: `repeat(${curColumns.value}, minmax(0, 1fr))`,
    gap: `${addUnit(rowGapComputed.value)} ${addUnit(columnGapComputed.value)}`,
  }
})

// 子项可见性直接调用子组件暴露的 setShow（useChildren 收集的是 expose 感知的代理，方法可达）
watchEffect(() => {
  const hasSuffix = children.some(child => child.suffix)
  let count = curColumns.value * props.collapsedRows
  if (hasSuffix) {
    count -= 1
  }
  children
    .filter(child => !child.suffix)
    .forEach((child, index) => {
      child.setShow(props.collapsed
        ? index < count
        : true)
    })
})

onResize()
window.addEventListener('resize', onResize)

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

function onResize() {
  if (isObject(props.columns)) {
    const clientWidth = document.body.clientWidth
    const { xs, sm, md, lg, xl, xxl } = props.columns
    if (clientWidth >= token.value.screenXXL && xxl) {
      curColumns.value = xxl
      return
    }
    if (clientWidth >= token.value.screenXL && xl) {
      curColumns.value = xl
      return
    }
    if (clientWidth >= token.value.screenLG && lg) {
      curColumns.value = lg
      return
    }
    if (clientWidth >= token.value.screenMD && md) {
      curColumns.value = md
      return
    }
    if (clientWidth >= token.value.screenSM && sm) {
      curColumns.value = sm
      return
    }
    if (clientWidth < token.value.screenSM && xs) {
      curColumns.value = xs
      return
    }
  }
  curColumns.value = props.columns
}

linkChildren({
  columnGap: computed(() => columnGapComputed.value),
  columns: computed(() => curColumns.value),
  collapsed: computed(() => props.collapsed),
  collapsedRows: computed(() => props.collapsedRows),
})
</script>

<template>
  <div
    :style="styleComputed"
    class="grid"
  >
    <slot />
  </div>
</template>
