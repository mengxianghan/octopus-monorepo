<script setup lang="ts">
import type { PressTouchEvent } from '@octopus/composables/uniapp'
import type { DndItemContext } from '../dnd-item/common'
import type { DndHandleProps, DndHandleSlots } from './common'
import { useMouseDown, useSimulatedPress } from '@octopus/composables/uniapp'
import { cn } from '@octopus/utils/uniapp'
import { inject, ref } from 'vue'
import { dndItemContextKey } from '../dnd-item/common'
import { defaultDndHandleProps } from './common'

defineOptions({
  name: 'DndHandle',
  options: {
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

withDefaults(
  defineProps<DndHandleProps>(),
  defaultDndHandleProps,
)

defineSlots<DndHandleSlots>()

const injectedItemContext = inject<DndItemContext>(dndItemContextKey)

if (!injectedItemContext) {
  throw new Error('DndHandle must be included in DndItem.')
}

const itemContext: DndItemContext = injectedItemContext

const dragging = ref(false)

const [
  onDragSimulatedPressTouchStart,
  onDragSimulatedPressTouchMove,
  onDragSimulatedPressTouchEnd,
] = useSimulatedPress({
  start: () => {
    dragging.value = true
    itemContext.start()
  },
  move: (_, { delta }) => {
    itemContext.move(delta.x, delta.y)
  },
  end: () => {
    itemContext.end()
  },
  duration: 150,
})

function onDragTouchStart(event: PressTouchEvent) {
  itemContext.immediateStart()
  onDragSimulatedPressTouchStart(event)
}

function onDragTouchMove(event: PressTouchEvent) {
  onDragSimulatedPressTouchMove(event)
}

function onDragTouchEnd() {
  dragging.value = false
  onDragSimulatedPressTouchEnd()
}

const onDragMouseDown = useMouseDown(
  onDragTouchStart,
  onDragTouchMove,
  onDragTouchEnd,
)

defineExpose({})
</script>

<template>
  <view
    :class="cn(
      'y-dnd-handle relative box-border flex cursor-pointer flex-col',
      dragging && 'y-dnd-handle--dragging',
      classes?.root,
    )"
    :style="styles?.root"
    @touchstart.stop.prevent="onDragTouchStart"
    @touchmove.stop.prevent="onDragTouchMove"
    @touchend="onDragTouchEnd"
    @touchcancel="onDragTouchEnd"
    @mousedown.stop="onDragMouseDown"
  >
    <slot />
  </view>
</template>

<style scoped lang="scss">
.y-dnd-handle--dragging {
  touch-action: none;
}
</style>
