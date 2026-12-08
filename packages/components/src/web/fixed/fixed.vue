<script setup lang="ts">
import type { CSSProperties } from 'vue'
import type { FixedProps, FixedSlots } from './common'
import { cn } from '@octopus/utils'
import { computed, onMounted, onUpdated, ref } from 'vue'
import { defaultFixedProps } from './common'

defineOptions({
  name: 'Fixed',
})

const props = withDefaults(
  defineProps<FixedProps>(),
  defaultFixedProps,
)

defineSlots<FixedSlots>()

const fixedInnerRef = ref<HTMLDivElement>()
const height = ref<number>(0)

onMounted(() => {
  calculateHeight()
})

onUpdated(() => {
  calculateHeight()
})

const fixedStyle = computed<CSSProperties>(() => {
  const style: CSSProperties = {}

  if (props.placeholder && height.value) {
    style.height = `${height.value}px`
  }

  return style
})

function calculateHeight() {
  const { height: _height } = fixedInnerRef.value?.getBoundingClientRect() as DOMRect
  height.value = _height
}

defineExpose({
  update: calculateHeight,
})
</script>

<template>
  <div
    :class="classes?.root"
    :style="[fixedStyle, styles?.root]"
  >
    <div
      ref="fixedInnerRef"
      :class="cn(
        'fixed left-0 right-0',
        {
          'top-0': position === 'top',
          'bottom-0': position === 'bottom',
          'van-safe-area-top': safeAreaInsetTop,
          'van-safe-area-bottom': safeAreaInsetBottom,
        },
        classes?.fixed,
      )"
      :style="styles?.fixed"
    >
      <div
        :class="classes?.content"
        :style="styles?.content"
      >
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">

</style>
