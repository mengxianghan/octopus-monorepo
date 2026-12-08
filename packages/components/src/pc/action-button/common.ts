export interface ActionButtonProps {
  tag?: string
  divider?: boolean
  disabled?: boolean
  hovered?: boolean
}

export interface ActionButtonEmits {
  (e: 'click'): void
  (e: 'mousedown'): void
}

export interface ActionButtonSlots {
  default?: () => any
}

export type ActionButtonInstance = InstanceType<typeof import('./action-button.vue')['default']>

export const defaultActionButtonProps = {
  tag: 'span',
  divider: true,
}
