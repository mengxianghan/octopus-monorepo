import type { CSSProperties } from 'vue'

export type DndHandleInstance = InstanceType<typeof import('./dnd-handle.vue')['default']>

export type DndHandleClassNames = 'root'

export type DndHandleStyleNames = 'root'

export interface DndHandleProps {
  classes?: Partial<Record<DndHandleClassNames, string>>
  styles?: Partial<Record<DndHandleStyleNames, CSSProperties>>
}

export const defaultDndHandleProps = {}

export interface DndHandleSlots {
  default: () => any
}
