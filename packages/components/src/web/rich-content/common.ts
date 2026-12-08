import type { CSSProperties } from 'vue'

export type RichContentInstance = InstanceType<typeof import('./rich-content.vue')['default']>

export type RichContentClassNames = 'root'

export type RichContentStyleNames = 'root'

export interface RichContentProps {
  /** 远程内容地址（优先于 content，通过 getContent 拉取） */
  url?: string
  /** 直传 HTML 内容 */
  content?: string
  /** 前置内容（如题号/分数），插入第一个块级标签内部 */
  prepend?: string | undefined | null
  /** 内容格式化（渲染前对原始内容调用，如去除 HTML 标签） */
  formatter?: (value: string) => string
  /** 远程内容拉取方法（如 app 侧传 apis.common.file.getContentByUrl）；使用 url 拉取时必填 */
  getContent?: (url: string) => Promise<string>
  classes?: Partial<Record<RichContentClassNames, string>>
  styles?: Partial<Record<RichContentStyleNames, CSSProperties>>
}

export interface RichContentEmits {
  /** 内容渲染完成（html 赋值并更新 DOM 后触发） */
  loaded: []
}

export const defaultRichContentProps = {}

export interface RichContentSlots {
  empty?: () => void
}
