import type { ComponentPublicInstance, CSSProperties, InjectionKey, UnwrapRef } from 'vue'

export interface DndExpose {}

export type DndInstance = ComponentPublicInstance<DndProps<any>, DndExpose>

export type DndClassNames = 'root'

export type DndStyleNames = 'root'

export type DndDirection = 'vertical' | 'grid'

export interface DndProps<T> {
  list?: T[]
  /**
   * 拖拽方向：vertical 垂直列表（默认）；grid 宫格，支持横纵向让位
   */
  direction?: DndDirection
  classes?: Partial<Record<DndClassNames, string>>
  styles?: Partial<Record<DndStyleNames, CSSProperties>>
}

// 注意：默认值不在此声明——withDefaults 中出现默认值的 prop 不会生成运行时声明，
// 小程序端 u-p 通道的对应值不会进入 props（详见 dnd.vue 中 direction 的兜底）
export const defaultDndProps = {}

export interface DndSlots<T> {
  default: (props: { list: DndListItem<T>[] }) => any
}

export interface DndEmits<T> {
  (e: 'update:list', list: T[]): void
  (e: 'item-drag-start', event: { itemIndex: number }): void
  (e: 'item-drag-move', event: { itemIndex: number, insertIndex: number }): void
  (e: 'item-drop', event: { itemIndex: number, insertIndex: number }): void
}

export interface DndItemInfo {
  /**
   * 让位位移（px）：拖动中被拖项悬停其他槽位时，该项被挤往的槽位与自身槽位的坐标差。
   * vertical 模式下 offsetY 为被拖项高度的倍数，offsetX 恒为 0
   */
  offsetX: number
  offsetY: number
  dragging: boolean
}

export interface DndListItem<T> {
  data: UnwrapRef<T>
  itemInfo: DndItemInfo
  key: string
  /**
   * v-for :key 专用：每次 drop 后变化，强制小程序端重建 slot 子树视图节点，
   * 使子树内自定义组件（如嵌套的 y-dnd）拿到最新 props（小程序端 slot 内组件
   * 的 u-p props 更新在节点移动后不可靠，重建后走初始赋值通道则始终正确）。
   * 数据匹配（认领 / rectItems）仍用稳定的 {@link key}。
   */
  slotKey: string
}

export interface DndNodeRect {
  top: number
  right: number
  bottom: number
  left: number
  height: number
  width: number
}

export interface DndRectItem {
  key: string
  getRect: () => Promise<DndNodeRect>
}

export interface DndClaimedItem<T> {
  key: string
  data: UnwrapRef<T>
}

export interface DndContext<T> {
  list: DndListItem<T>[]
  dragging: boolean
  direction: DndDirection
  currentHeight: number
  dragStart: (itemIndex: number) => void
  dragMove: (itemIndex: number, insertIndex: number) => void
  drop: (itemIndex: number, insertIndex: number) => void
  rectItems: DndRectItem[]
  addRectItem: (rectItem: DndRectItem) => void
  removeRectItem: (rectItem: DndRectItem) => void
  /**
   * 认领 list 中第一个未被认领的项，返回其 key 与原始数据。
   * DndItem 挂载时调用、卸载时 release——不依赖 props 传递 key，
   * 规避小程序端组件重挂载后 props 丢失的问题。
   */
  claimItem: () => DndClaimedItem<T> | undefined
  releaseItem: (data: any) => void
}

export const dndContextKey = Symbol('y-dnd') as InjectionKey<DndContext<any>>
