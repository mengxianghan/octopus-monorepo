export interface ToolbarProps {
  useCard?: boolean
}

export interface ToolbarSlots {
  default?: () => any
  extra?: () => any
}

export type ToolbarInstance = InstanceType<typeof import('./toolbar.vue')['default']>

export const defaultToolbarProps = {}
