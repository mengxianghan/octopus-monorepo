<script setup lang="ts" generic="T">
import type { UnwrapRef } from 'vue'
import type { DndContext, DndEmits, DndListItem, DndProps, DndRectItem, DndSlots } from './common'
import { uniqueId } from '@octopus/utils'
import { cn } from '@octopus/utils/uniapp'
import { computed, provide, reactive, ref, unref, watch } from 'vue'
import { defaultDndProps, dndContextKey } from './common'

defineOptions({
  name: 'Dnd',
  options: {
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(
  defineProps<DndProps<T>>(),
  defaultDndProps,
)

const emit = defineEmits<DndEmits<T>>()

defineSlots<DndSlots<T>>()

const keyMap = new WeakMap<object, string>()

const innerList = ref(props.list || [])

// drop 世代计数：驱动 slotKey 变化（声明需在 dndList 之前，watch 立即求值会触达）
const dropCount = ref(0)

watch(
  () => props.list,
  () => {
    innerList.value = props.list || []
  },
)

const dndList = computed(() => {
  return unref(innerList.value).map((item) => {
    const target = Object(item)
    const key = keyMap.get(target) || uniqueId('y-dnd-')

    keyMap.set(target, key)

    return reactive({
      data: item,
      itemInfo: reactive({
        offsetX: 0,
        offsetY: 0,
        dragging: false,
      }),
      key,
      slotKey: `${key}:${dropCount.value}`,
    })
  }) as DndListItem<T>[]
})

function dragStart(itemIndex: number) {
  emit('item-drag-start', { itemIndex })
}

function dragMove(itemIndex: number, insertIndex: number) {
  emit('item-drag-move', { itemIndex, insertIndex })
}

function drop(itemIndex: number, insertIndex: number) {
  if (itemIndex !== insertIndex) {
    innerList.value = arrayMove(unref(innerList.value), itemIndex, insertIndex)
    // 递增 slotKey 世代：强制小程序端重建 slot 子树视图节点，
    // 子树内嵌套自定义组件（如内层 y-dnd）由此获取最新 props（其 u-p 更新通道在节点移动后不可靠）
    dropCount.value++
    emit('update:list', innerList.value as T[])
  }
  emit('item-drop', { itemIndex, insertIndex })
}

const dragging = ref(false)

const rectItems: DndRectItem[] = []

function addRectItem(rectItem: DndRectItem) {
  if (!rectItems.includes(rectItem)) {
    rectItems.push(rectItem)
  }
}

function removeRectItem(rectItem: DndRectItem) {
  if (rectItems.includes(rectItem)) {
    rectItems.splice(rectItems.indexOf(rectItem), 1)
  }
}

// 项认领：DndItem 按挂载顺序（与 list 渲染顺序一致）认领 list 中第一个未被认领的项，
// 不依赖跨组件边界的 props 传递 key（小程序端组件重挂载后 props 可能丢失）
const claimedItems = new WeakMap<object, true>()

function claimItem() {
  const target = unref(innerList.value).find(item => !claimedItems.has(Object(item)))
  if (!target) {
    return undefined
  }
  claimedItems.set(Object(target), true)
  const key = keyMap.get(Object(target))
  return key === undefined ? undefined : { key, data: target as UnwrapRef<T> }
}

function releaseItem(data: any) {
  claimedItems.delete(Object(data))
}

provide<DndContext<any>>(
  dndContextKey,
  reactive({
    list: dndList,
    dragging,
    // props.direction 未声明时（未传）兜底 vertical；props 声明见 common.ts 注意事项
    direction: computed(() => props.direction || 'vertical'),
    currentHeight: 0,
    dragStart,
    dragMove,
    drop,
    rectItems,
    addRectItem,
    removeRectItem,
    claimItem,
    releaseItem,
  }),
)

defineExpose({})

function arrayMove<Item>(array: Item[], fromIndex: number, toIndex: number): Item[] {
  if (
    fromIndex === toIndex
    || fromIndex < 0
    || fromIndex >= array.length
    || toIndex < 0
    || toIndex >= array.length
  ) {
    return array
  }

  const result = array.slice()
  const [moved] = result.splice(fromIndex, 1)
  result.splice(toIndex, 0, moved)
  return result
}
</script>

<template>
  <view
    :class="cn('y-dnd relative box-border flex flex-col', classes?.root)"
    :style="styles?.root"
  >
    <slot :list="dndList" />
  </view>
</template>

<style scoped lang="scss">
</style>
