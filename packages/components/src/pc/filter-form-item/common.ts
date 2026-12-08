import type { FormItemProps } from 'antdv-next'
import type { FilterFormShareProps } from '../filter-form/common'

export type FilterFormItemInstance = InstanceType<typeof import('./filter-form-item.vue')['default']>

export interface FilterFormItemProps extends FormItemProps, FilterFormShareProps {}

export interface FilterFormItemSlots {
  default?: () => any
}

export const defaultFilterFormItemProps = {
  colon: true,
  tooltip: null,
}
