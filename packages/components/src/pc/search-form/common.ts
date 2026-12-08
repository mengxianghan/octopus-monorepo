import type { FormProps } from 'antdv-next'

export interface SearchFormProps extends Partial<Pick<FormProps, 'labelCol' | 'wrapperCol' | 'model'>> {
  columns?: number | Record<string, number>
  gutter?: number | number[]
  bordered?: boolean
  collapsed?: boolean
  collapsedRows?: number
  useCard?: boolean
}

export interface SearchFormSlots {
  default?: () => any
}

export type SearchFormInstance = InstanceType<typeof import('./search-form.vue')['default']>

export type NamePath = string | number | Array<string | number>

export const defaultSearchFormProps = {
  columns: 4,
  gutter: () => [12, 12],
  useCard: true,
}
