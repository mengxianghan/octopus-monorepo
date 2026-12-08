import type { ComputedRef, InjectionKey } from 'vue'

// 选项值类型（后端 id 可能为 string 或 number），包内自持，不依赖 @octopus/apis
export type Numeric = number | string

export interface TagSelectProps {
  modelValue?: Numeric | Numeric[]
  multiple?: boolean
  options?: TagSelectOption[]
  collapsible?: boolean
  collapsed?: boolean
}

export interface TagSelectEmits {
  (e: 'update:collapsed', collapsed: boolean): void
  (e: 'update:modelValue', value: any): void
  (e: 'collapse', collapsed: boolean): void
  (e: 'change', value: any, options: TagSelectOption | TagSelectOption[] | null): void
}

export interface TagSelectSlots {
  default?: () => any
  option?: (props: TagSelectOption) => any
  collapse?: (props: { collapsed: boolean }) => any
}

export type TagSelectInstance = InstanceType<typeof import('./tag-select.vue')['default']>

export interface TagSelectOption {
  label: string
  value: Numeric
  unlimited?: boolean
}

export interface TagSelectContext {
  onSelect: (value: Numeric) => void
  modelValue: ComputedRef<Numeric | Numeric[] | undefined>
  multiple: ComputedRef<boolean>
}

export const TAG_SELECT_KEY: InjectionKey<TagSelectContext> = Symbol('x-tag-select')

export const defaultTagSelectProps = {
  multiple: false,
  options: () => [],
  collapsible: true,
  collapsed: true,
}
