import type { FormProps } from 'antdv-next'
import type { InjectionKey } from 'vue'

export type FilterFormInstance = InstanceType<typeof import('./filter-form.vue')['default']>

export interface FilterFormProps extends FormProps, FilterFormShareProps {}

export interface FilterFormShareProps {
  labelWidth?: string | number
}

export interface FilterFormSlots {
  default?: () => any
}

export interface FilterFormContext {
  props: FilterFormProps
}

export const defaultFilterFormProps = {
  layout: 'horizontal' as FormProps['layout'],
}

export const filterFormContextKey = Symbol('filterFormContext') as InjectionKey<FilterFormContext>
