export interface GridItemProps {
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

export interface GridItemSlots {
  default?: (props: { overflow: boolean }) => any
}

export type GridItemInstance = InstanceType<typeof import('./grid-item.vue')['default']>

/** 经 defineExpose 暴露给父级 grid 的契约（useChildren 收集的是 expose 感知的代理，见 @octopus/composables/web） */
export interface GridItemExposed {
  setShow: (show: boolean) => void
}

export const defaultGridItemProps = {
  span: 1,
  offset: 0,
}
