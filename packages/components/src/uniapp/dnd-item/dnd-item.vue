<script setup lang="ts">
import type { DndClaimedItem, DndContext, DndItemInfo, DndNodeRect, DndRectItem } from '../dnd/common'
import type { DndItemProps, DndItemSlots } from './common'
import { uniqueId } from '@octopus/utils'
import { cn } from '@octopus/utils/uniapp'
import { computed, getCurrentInstance, inject, normalizeStyle, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { dndContextKey } from '../dnd/common'
import { defaultDndItemProps, dndItemContextKey } from './common'

defineOptions({
  name: 'DndItem',
  options: {
    virtualHost: true,
    styleIsolation: 'shared',
  },
})

const props = withDefaults(
  defineProps<DndItemProps>(),
  defaultDndItemProps,
)

defineSlots<DndItemSlots>()

const injectedDndContext = inject<DndContext<any>>(dndContextKey)

if (!injectedDndContext) {
  throw new Error('DndItem must be included in Dnd.')
}

const dndContext: DndContext<any> = injectedDndContext

const instance = getCurrentInstance()
const itemId = uniqueId('y-dnd-item-')

// 挂载时向 Dnd 认领自身的列表项（与 v-for 挂载顺序一致，取第一个未被认领的项）。
// 不用 props 传 key：小程序端组件重挂载后 props 会丢失，认领锚定在 list 数据对象上，重渲染/重挂载均稳定。
const claimed = ref<DndClaimedItem<any> | undefined>()

const selfItem = computed(() => {
  const key = claimed.value?.key
  return key === undefined ? undefined : dndContext.list.find(item => item.key === key)
})
const selfItemInfo = computed(() => selfItem.value?.itemInfo)

let dropItemInfo: DndItemInfo | null = null
let currentIndex = -1
let targetIndex = 0

const translate = ref({ x: 0, y: 0 })

const rectItem: DndRectItem = {
  key: '',
  getRect: () => new Promise<DndNodeRect>((resolve) => {
    let query = uni.createSelectorQuery()
    if (instance?.proxy) {
      query = query.in(instance.proxy)
    }
    query
      .select(`.${itemId}`)
      .boundingClientRect((data) => {
        resolve(data as DndNodeRect)
      })
      .exec()
  }),
}

onMounted(() => {
  claimed.value = dndContext.claimItem()
  rectItem.key = claimed.value?.key ?? ''
  dndContext.addRectItem(rectItem)
})

onBeforeUnmount(() => {
  if (claimed.value) {
    dndContext.releaseItem(claimed.value.data)
  }
  dndContext.removeRectItem(rectItem)
})

interface RectItemEntry {
  rect: DndNodeRect
  key: string
}

let rectInfoList: RectItemEntry[] | null = null

function immediateStart() {
  Promise.all(dndContext.rectItems.map(rectItem => rectItem.getRect())).then((rects) => {
    // 不排序：rectItems 挂载顺序与 list 渲染顺序一致（grid 模式下必须按此顺序对应槽位）
    rectInfoList = rects
      .map((rect, i) => ({ rect, key: dndContext.rectItems[i].key }))
      .filter(entry => entry.rect)
  })
}

function start() {
  dndContext.dragging = true
  if (selfItemInfo.value) {
    selfItemInfo.value.dragging = true
  }
}

function move(deltaX: number, deltaY: number) {
  const list = rectInfoList
  if (!list) {
    return
  }

  const myKey = claimed.value?.key
  if (currentIndex === -1) {
    currentIndex = myKey === undefined ? -1 : list.findIndex(entry => entry.key === myKey)
    if (currentIndex === -1) {
      return
    }
    dndContext.currentHeight = list[currentIndex].rect.height
    dndContext.dragStart(currentIndex)
  }

  translate.value = { x: deltaX, y: deltaY }

  const { rect } = list[currentIndex]

  targetIndex = (() => {
    if (dndContext.direction === 'grid') {
      // 落点槽位 = 被拖项中心（跟随位移）距离最近的槽位中心
      const centerX = (rect.left + rect.right) / 2 + deltaX
      const centerY = (rect.top + rect.bottom) / 2 + deltaY
      let nearest = currentIndex
      let minDistance = Infinity
      for (let i = 0; i < list.length; i++) {
        const targetRect = list[i].rect
        const dx = centerX - (targetRect.left + targetRect.right) / 2
        const dy = centerY - (targetRect.top + targetRect.bottom) / 2
        const distance = dx * dx + dy * dy
        if (distance < minDistance) {
          minDistance = distance
          nearest = i
        }
      }
      return nearest
    }

    if (deltaY < 0) {
      const top = rect.top + deltaY
      for (let i = 0; i < currentIndex; i++) {
        const targetRect = list[i].rect
        if (top < targetRect.top + targetRect.height / 2) {
          return i
        }
      }
    }
    else if (deltaY > 0) {
      const bottom = rect.bottom + deltaY
      for (let i = list.length - 1; i > currentIndex; i--) {
        const targetRect = list[i].rect
        if (bottom > targetRect.bottom - targetRect.height / 2) {
          return i
        }
      }
    }
    return currentIndex
  })()

  const targetListItem = dndContext.list.find(item => item.key === list[targetIndex].key)
  const targetItemInfo = targetListItem?.itemInfo

  if (targetItemInfo && dropItemInfo !== targetItemInfo) {
    // 槽位填充：被拖项悬停 targetIndex 槽位，其余项保持相对顺序填充剩余槽位，
    // 每项的让位位移 = 应去槽位 rect − 自身原 rect（像素，同时覆盖横纵向）
    rectInfoList!.forEach((entry, index) => {
      const listItem = dndContext.list.find(l => l.key === entry.key)
      if (!listItem) {
        return
      }
      if (index === currentIndex) {
        listItem.itemInfo.offsetX = 0
        listItem.itemInfo.offsetY = 0
        return
      }
      const visualIndex = index < currentIndex ? index : index - 1
      const slot = visualIndex < targetIndex ? visualIndex : visualIndex + 1
      listItem.itemInfo.offsetX = list[slot].rect.left - entry.rect.left
      listItem.itemInfo.offsetY = list[slot].rect.top - entry.rect.top
    })
    if (dropItemInfo) {
      dndContext.dragMove(currentIndex, targetIndex)
    }
    dropItemInfo = targetItemInfo
  }
}

function end() {
  const fromIndex = currentIndex
  const toIndex = dropItemInfo ? targetIndex : currentIndex
  rectInfoList = null
  dropItemInfo = null
  dndContext.dragging = false
  if (selfItemInfo.value) {
    selfItemInfo.value.dragging = false
  }
  translate.value = { x: 0, y: 0 }
  currentIndex = -1
  dndContext.list.forEach(({ itemInfo }) => {
    itemInfo.offsetX = 0
    itemInfo.offsetY = 0
  })
  if (fromIndex !== -1) {
    dndContext.drop(fromIndex, toIndex)
  }
}

provide(dndItemContextKey, {
  immediateStart,
  start,
  move,
  end,
})

defineExpose({})

const dndItemClass = computed(() => cn(
  'y-dnd-item relative box-border flex flex-col',
  selfItemInfo.value?.dragging && 'y-dnd-item--active',
  !selfItemInfo.value?.dragging && dndContext.dragging && 'y-dnd-item--passive',
  itemId,
  props.classes?.root,
  selfItemInfo.value?.dragging && props.classes?.active,
))

const dndItemStyle = computed(() => {
  const info = selfItemInfo.value
  const x = info?.dragging ? translate.value.x : (info?.offsetX || 0)
  const y = info?.dragging ? translate.value.y : (info?.offsetY || 0)

  return normalizeStyle([
    { transform: `translate3d(${x}px, ${y}px, 0)` },
    props.styles?.root,
    info?.dragging && props.styles?.active,
  ])
})
</script>

<template>
  <view
    :class="dndItemClass"
    :style="dndItemStyle"
  >
    <slot />
  </view>
</template>

<style scoped lang="scss">
.y-dnd-item--active {
  z-index: 1;
}

.y-dnd-item--passive {
  transition:
    transform var(--y-dnd-duration, 300ms),
    opacity var(--y-dnd-duration, 300ms);
}
</style>
