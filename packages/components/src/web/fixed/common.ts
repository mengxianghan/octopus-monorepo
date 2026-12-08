import type { CSSProperties } from 'vue'

export type FixedInstance = InstanceType<typeof import('./fixed.vue')['default']>

export type FixedClassNames = 'root' | 'fixed' | 'content'

export type FixedStyleNames = 'root' | 'fixed' | 'content'

export interface FixedProps {
  /** 吸附位置：top 顶部 / bottom 底部 */
  position?: FixedPosition
  /** 是否生成占位元素（占位高度 = 内容实际高度，避免内容跳动） */
  placeholder?: boolean
  /** 顶部安全区适配（vant 宿主生效：van-safe-area-top） */
  safeAreaInsetTop?: boolean
  /** 底部安全区适配（vant 宿主生效：van-safe-area-bottom） */
  safeAreaInsetBottom?: boolean
  classes?: Partial<Record<FixedClassNames, string>>
  styles?: Partial<Record<FixedStyleNames, CSSProperties>>
}

export type FixedPosition = 'top' | 'bottom'

export const defaultFixedProps = {
  position: 'bottom' as FixedPosition,
  placeholder: true,
  safeAreaInsetBottom: true,
}

export interface FixedSlots {
  default: () => void
}
