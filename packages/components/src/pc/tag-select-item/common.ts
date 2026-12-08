export interface TagSelectItemProps {
  record: Record<string, any>
}

export interface TagSelectItemSlots {
  default?: () => any
}

export type TagSelectItemInstance = InstanceType<typeof import('./tag-select-item.vue')['default']>

export const defaultTagSelectItemProps = {}
