import type { CSSProperties, VNode } from 'vue'

export type EmptyInstance = InstanceType<typeof import('./empty.vue')['default']>

export type EmptyClassNames = 'root' | 'image' | 'description'

export type EmptyStyleNames = 'root' | 'image' | 'description'

export type EmptyImage = string | VNode

export interface EmptyProps {
  /**
   * 缺省文案
   */
  description?: string
  /**
   * 缺省图像，三态：
   * - VNode：自定义渲染（消费方 h(...) 传入）
   * - iconify 图标名：'prefix:name' 或 'prefix--name'（顺序不分前后），渲染为 <span class="iconify prefix--name" />；
   *   依赖宿主 tailwind 集成 addIconSelectors 注册对应集合（@octopus/tailwind 预设已内置 tdesign，
   *   其他集合由宿主在 tailwind.config plugins 追加 addIconSelectors(['xxx']) 并安装 @iconify-json/xxx），
   *   图标不存在时该类无 CSS 规则，渲染为空（离线、无请求、无报错）
   * - 图片 URL / 路径（http(s)://、//、./、/、data:、blob:、含 / 或图片扩展名），渲染为 <img>
   * 不传默认 FileSearchOutlined
   */
  image?: EmptyImage
  /**
   * 尺寸：default 用于主内容区，small 用于侧栏、树等紧凑区域
   */
  size?: 'default' | 'small'
  classes?: Partial<Record<EmptyClassNames, string>>
  styles?: Partial<Record<EmptyStyleNames, CSSProperties>>
}

export interface EmptySlots {
  default?: () => any
}

// 注：image 的默认值（FileSearchOutlined）不能写在本对象中 —— 图标是函数组件，
// 作为 props 默认值会被 Vue 误判为 factory 调用，故在组件内显式兜底
export const defaultEmptyProps = {
  description: '暂无数据',
  size: 'default' as const,
}
