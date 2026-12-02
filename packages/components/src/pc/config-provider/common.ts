export type ConfigProviderInstance = InstanceType<typeof import('./config-provider.vue')['default']>

export interface ConfigProviderProps {}

export interface ConfigProviderSlots {
  default: () => void
}

export const defaultConfigProviderProps = {}
