import type { FormItemProps } from 'antdv-next'

export interface SearchFormItemProps extends Partial<Pick<FormItemProps, 'name'>> {
  span?: number
  xs?: number
  sm?: number
  md?: number
  lg?: number
  xl?: number
  xxl?: number
  offset?: number
  suffix?: boolean
}

export interface SearchFormItemSlots {
  default?: () => any
}

export type SearchFormItemInstance = InstanceType<typeof import('./search-form-item.vue')['default']>

export const defaultSearchFormItemProps = {}
