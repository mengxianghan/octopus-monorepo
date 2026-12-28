import type { CSSProperties, InjectionKey } from 'vue'

export type DndItemInstance = InstanceType<typeof import('./dnd-item.vue')['default']>

export type DndItemClassNames = 'root' | 'active'

export type DndItemStyleNames = 'root' | 'active'

export interface DndItemProps {
  classes?: Partial<Record<DndItemClassNames, string>>
  styles?: Partial<Record<DndItemStyleNames, CSSProperties>>
}

export const defaultDndItemProps = {}

export interface DndItemSlots {
  default: () => any
}

export interface DndItemContext {
  immediateStart: () => void
  start: () => void
  move: (deltaX: number, deltaY: number) => void
  end: () => void
}

export const dndItemContextKey = Symbol('y-dnd-item') as InjectionKey<DndItemContext>
