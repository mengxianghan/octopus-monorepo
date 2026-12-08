import type { ComputedRef, InjectionKey } from 'vue'

export interface GridProps {
  columns?: number | Record<string, number>
  gutter?: number | number[]
  collapsed?: boolean
  collapsedRows?: number
}

export interface GridSlots {
  default?: () => any
}

export type GridInstance = InstanceType<typeof import('./grid.vue')['default']>

export interface GridContext {
  columnGap: ComputedRef<number>
  columns: ComputedRef<number>
  collapsed: ComputedRef<boolean>
  collapsedRows: ComputedRef<number>
}

export const GRID_KEY: InjectionKey<GridContext> = Symbol('grid_key')

export const defaultGridProps = {
  columns: 24,
  gutter: 0,
  collapsedRows: 1,
}
