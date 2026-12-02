import type { InjectionKey } from 'vue'

export type UserInstance = InstanceType<typeof import('./user.vue')['default']>

export interface UserProps {}

export const defaultUserProps = {}

export interface UserSlots {
  default: () => void
}

export interface UserEmits {
  (event: 'change'): void
}

export interface UserContext {}

export const userContextKey = Symbol('user') as InjectionKey<UserContext>
