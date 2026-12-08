// Props 接口定义
export interface EditorProps {
  value?: string
  /** 静态资源库地址，tinymce 脚本从 `${libUrl}/tinymce/tinymce.min.js` 加载 */
  libUrl?: string
}

// Emits 接口定义
export interface EditorEmits {
  (e: 'update:value', value: string): void
  (e: 'focus', value: string): void
  (e: 'blur'): void
}

// 组件实例类型
export type EditorInstance = InstanceType<typeof import('./editor.vue')['default']>

// 默认值对象
export const defaultEditorProps = {
  value: '',
  libUrl: '',
}
