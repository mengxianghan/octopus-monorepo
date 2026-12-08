export type SendCodeInstance = InstanceType<typeof import('./send-code.vue')['default']>

export interface SendCodeProps {
  /**
   * 倒计时时长（秒）
   */
  seconds?: number
}

export interface SendCodeSlots {
  default: (props: { count: number, disabled: boolean }) => void
}

export interface SendCodeEmits {
  (e: 'start'): void
  (e: 'stop'): void
  (e: 'reset'): void
}

export const defaultSendCodeProps = {
  seconds: 60,
}
