import type { CSSProperties } from 'vue'

export type ModalInstance = InstanceType<typeof import('./modal.vue')['default']>

export type ModalClassNames = 'root' | 'close' | 'title' | 'content' | 'footer' | 'cancelButton' | 'confirmButton'

export type ModalStyleNames = 'root' | 'close' | 'title' | 'content' | 'footer' | 'cancelButton' | 'confirmButton'

export interface ModalProps {
  title?: string
  content?: string
  confirmButtonText?: string
  cancelButtonText?: string
  showConfirmButton?: boolean
  showCancelButton?: boolean
  onConfirm?: () => void
  onCancel?: () => void
  closeable?: boolean
  classes?: Partial<Record<ModalClassNames, string>>
  styles?: Partial<Record<ModalStyleNames, CSSProperties>>
  beforeClose?: () => Promise<boolean>
}

export const defaultModalProps = {
  confirmButtonText: '确定',
  cancelButtonText: '取消',
  showConfirmButton: true,
  showCancelButton: true,
}

export interface ModalEmits {
  (e: 'confirm'): void
  (e: 'cancel'): void
}
