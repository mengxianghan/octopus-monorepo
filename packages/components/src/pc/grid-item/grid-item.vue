<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { GridItemProps } from './common'
import { useParent } from '@octopus/composables/web'
import { theme } from 'antdv-next'
import { computed, onBeforeUnmount, ref, toRefs, watch } from 'vue'
import { GRID_KEY } from '../grid/common'
import { defaultGridItemProps } from './common'

defineOptions({
  name: 'GridItem',
})

const props = withDefaults(defineProps<GridItemProps>(), defaultGridItemProps)

const { parent } = useParent(GRID_KEY)
const { token } = theme.useToken()

const show = ref(true)
const curSpan = ref(props.span)

const styleComputed = computed(() => {
  if (!parent) {
    return
  }
  let span = curSpan.value + props.offset
  if (span > parent.columns.value) {
    span = parent.columns.value
  }
  const styles: CSSProperties = {
    gridColumn: `span ${span} / span ${span}`,
  }
  if (props.suffix) {
    let cls = parent.columns.value
    if (span > 1 && span <= parent.columns.value) {
      cls = parent.columns.value - span + 1
    }
    styles.gridColumn = `${cls} / span ${span}`
  }
  if (props.offset) {
    styles.marginLeft = `calc(${(100 / span) * props.offset}% + ${(parent.columnGap.value / span) * props.offset}px)`
  }
  return styles
})
const overflowComputed = computed(() => {
  return parent!.collapsed.value
    ? Object.values(parent!.children)?.length > parent!.collapsedRows.value * parent!.columns.value
    : false
})

watch(
  () => toRefs(props),
  () => {
    onResize()
  },
)

init()

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
})

function init() {
  onResize()
  window.addEventListener('resize', onResize)
}

function setShow(value: boolean) {
  show.value = value
}

function onResize() {
  const clientWidth = document.body.clientWidth
  if (clientWidth >= token.value.screenXXL && props.xxl) {
    curSpan.value = props.xxl
    return
  }
  if (clientWidth >= token.value.screenXL && props.xl) {
    curSpan.value = props.xl
    return
  }
  if (clientWidth >= token.value.screenLG && props.lg) {
    curSpan.value = props.lg
    return
  }
  if (clientWidth >= token.value.screenMD && props.md) {
    curSpan.value = props.md
    return
  }
  if (clientWidth >= token.value.screenSM && props.sm) {
    curSpan.value = props.sm
    return
  }
  if (clientWidth < token.value.screenSM && props.xs) {
    curSpan.value = props.xs
    return
  }
  if (props.span) {
    curSpan.value = props.span
  }
}

defineExpose({
  setShow,
})
</script>

<template>
  <div
    v-show="show"
    :class="{
      'x-grid-item--suffix': suffix,
    }"
    :style="styleComputed"
    class="x-grid-item"
  >
    <slot :overflow="overflowComputed" />
  </div>
</template>

<style lang="scss" scoped></style>
