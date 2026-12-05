import type { Config } from 'tailwindcss'
import { addIconSelectors } from '@iconify/tailwind'
import plugin from 'tailwindcss/plugin'

/**
 * 共享插件：
 * 1. not-first / not-last variant（v4 的 not-* variant 在 v3 中自定义实现）
 * 2. .scroll-none 隐藏滚动条
 * 3. .scrollbar 细滚动条（6px，thumb 取 --color-bg-fill-secondary，hover 取 --color-bg-fill）
 */
const sharedPlugin = plugin(({ addVariant, addUtilities }) => {
  addVariant('not-first', '&:not(:first-child)')
  addVariant('not-last', '&:not(:last-child)')

  addUtilities({
    '.scroll-none': {
      'scrollbar-width': 'none',
      '-ms-overflow-style': 'none',
      '&::-webkit-scrollbar': {
        display: 'none',
      },
    },
    '.scrollbar': {
      'scrollbar-width': 'thin',
      'scrollbar-color': 'var(--color-bg-fill-secondary, rgba(0, 0, 0, 0.06)) transparent',
      '&::-webkit-scrollbar': {
        width: '6px',
        height: '6px',
        backgroundColor: 'transparent',
      },
      '&::-webkit-scrollbar-thumb': {
        backgroundColor: 'var(--color-bg-fill-secondary, rgba(0, 0, 0, 0.06))',
        borderRadius: '3px',
      },
      '&::-webkit-scrollbar-thumb:hover': {
        backgroundColor: 'var(--color-bg-fill, rgba(0, 0, 0, 0.15))',
      },
      '&::-webkit-scrollbar-corner': {
        backgroundColor: 'transparent',
      },
    },
  })
})

/**
 * 语义色 9 槽位：只定义主色，其余槽位默认由主色经 color-mix 计算
 * （浅色 = 主色混白、深色 = 主色混黑，比例参照 antd 色板 1~10 号与主色 6 号的混合关系），
 * 每个槽位同时支持 `--color-{name}-{槽位}` 变量覆盖
 *
 * 注意：值为 var() 的颜色禁止叠加 `/opacity` 透明度修饰符（v3 下会静默不生成），
 * 需要透明度时请在使用方本地用 `rgb(var(--color-{name}-rgb, ...) / <alpha-value>)` 覆盖
 */
function semanticColor(name: string, base: string) {
  const color = `var(--color-${name}, ${base})`
  const mixWhite = (pct: number) => `color-mix(in srgb, ${color} ${pct}%, white)`
  const mixBlack = (pct: number) => `color-mix(in srgb, ${color} ${pct}%, black)`
  return {
    /** 主色：实心按钮背景、强调文字/图标、选中态边框、进度/步骤当前态 */
    'DEFAULT': color,
    /** 主色 hover：实心按钮/可点色块的悬停态 */
    'hover': `var(--color-${name}-hover, ${mixWhite(80)})`,
    /** 主色 active：实心按钮按下态 */
    'active': `var(--color-${name}-active, ${mixBlack(85)})`,
    /** 浅底：filled 按钮背景、菜单/标签选中项背景、Tag/Alert 底色 */
    'light': `var(--color-${name}-light, ${mixWhite(10)})`,
    /** 浅底 hover：filled 按钮悬停、选中项悬停 */
    'light-hover': `var(--color-${name}-light-hover, ${mixWhite(30)})`,
    /** 浅底 active：filled 按钮按下；也用作浅色系边框（antd 3 号色即 border） */
    'light-active': `var(--color-${name}-light-active, ${mixWhite(45)})`,
    /** 深色：浅底上的深色文字 hover（Tag/Alert 文字悬停） */
    'dark': `var(--color-${name}-dark, ${mixBlack(75)})`,
    /** 深色 hover：浅底上的深色文字（Tag/Alert 标题文字色） */
    'dark-hover': `var(--color-${name}-dark-hover, ${mixBlack(60)})`,
    /** 深色 active：浅底深色文字按下态 */
    'dark-active': `var(--color-${name}-dark-active, ${mixBlack(45)})`,
  }
}

export interface HexToAlphaOptions {
  /** color-mix 插值色彩空间（in <space>），默认 srgb */
  space?: string
  /** color-mix 的混合色，默认 transparent（即透明度效果） */
  mixColor?: string
}

/**
 * 色值转 tailwind 函数颜色（供各端 tailwind.config 的 colors 使用）：
 * - color：CSS 变量名（'--color-xxx'）或 16 进制色值
 * 纯色输出 var(--xxx) / 原色值；/alpha 修饰时输出 color-mix
 * （tailwind v3 下 var() 字符串颜色不支持 alpha 修饰符，函数颜色是唯一单份定义且支持 alpha 的形式）
 */
export function hexToAlpha(color: string, options?: HexToAlphaOptions) {
  const { space = 'srgb', mixColor = 'transparent' } = options ?? {}
  const ref = color.startsWith('--') ? `var(${color})` : color
  return ({ opacityValue }: { opacityValue?: string }) =>
    opacityValue === undefined
      ? ref
      : `color-mix(in ${space}, ${ref} ${Number((Number(opacityValue) * 100).toFixed(2))}%, ${mixColor})`
}

const preset = {
  theme: {
    extend: {
      fontSize: {
        // 超小字号：角标、徽标数字
        '2xs': 'var(--font-size-2xs, 10px)',
      },
      colors: {
        // 品牌主色：主按钮、链接、选中态、品牌强调。默认 antd 蓝，各端在 :root 自行覆盖
        primary: semanticColor('primary', '#1677ff'),
        // 成功：成功提示、完成/已通过状态、正向反馈
        success: semanticColor('success', '#52c41a'),
        // 警告：警告提示、待处理/待审核、即将过期等需注意但未失败的状态
        warning: semanticColor('warning', '#faad14'),
        // 错误：表单校验失败、删除等危险操作、失败状态
        error: semanticColor('error', '#ff4d4f'),
      },
      textColor: {
        'main': 'var(--color-text-main, rgba(0, 0, 0, 0.88))', // 一级文本：标题、正文强调
        'body': 'var(--color-text-body, #333)', // 一级文本：正文
        'secondary': 'var(--color-text-secondary, rgba(0, 0, 0, 0.65))', // 二级文本：描述、次要正文
        'tertiary': 'var(--color-text-tertiary, rgba(0, 0, 0, 0.45))', // 三级文本：辅助说明、备注
        'quaternary': 'var(--color-text-quaternary, rgba(0, 0, 0, 0.25))', // 四级文本：最弱提示
        'placeholder': 'var(--color-text-placeholder, rgba(0, 0, 0, 0.25))', // 输入框占位符
        'disabled': 'var(--color-text-disabled, rgba(0, 0, 0, 0.25))', // 禁用态文字
        // 链接三态：默认 antd 蓝，hover/active 由 link 色混白/混黑计算，支持变量覆盖
        'link': 'var(--color-link, #1677ff)',
        'link-hover': 'var(--color-link-hover, color-mix(in srgb, var(--color-link, #1677ff) 80%, white))',
        'link-active': 'var(--color-link-active, color-mix(in srgb, var(--color-link, #1677ff) 85%, black))',
      },
      backgroundColor: {
        'body': 'var(--color-bg-body, #f8f8f8)', // 页面大背景（layout 底色）
        'mask': 'var(--color-bg-mask, rgba(0, 0, 0, 0.45))', // 弹窗/抽屉/加载遮罩
        // antd 原版 fill 四档中性填充色阶：hover、按下、滚动条、轨道等统一从这里取
        'fill': 'var(--color-bg-fill, rgba(0, 0, 0, 0.15))', // 最深档：按下 active、滚动条 hover、滑块轨道
        'fill-secondary': 'var(--color-bg-fill-secondary, rgba(0, 0, 0, 0.06))', // 滚动条、菜单 hover
        'fill-tertiary': 'var(--color-bg-fill-tertiary, rgba(0, 0, 0, 0.04))', // 菜单/按钮 hover 灰底
        'fill-quaternary': 'var(--color-bg-fill-quaternary, rgba(0, 0, 0, 0.02))', // 最弱档：斑马纹、极浅分区
      },
      borderColor: {
        divider: 'var(--color-border-divider, #d9d9d9)', // 组件边框：输入框、卡片、表格边
        split: 'var(--color-border-split, rgba(5, 5, 5, 0.06))', // 分割线：列表项、区块间更浅的分隔
      },
      borderRadius: {
        'sm': 'var(--radius-sm, 2px)', // 小元素：标签、勾选框
        'DEFAULT': 'var(--radius, 4px)', // 默认：按钮、输入框
        'md': 'var(--radius-md, 6px)', // 中等：卡片、弹窗
        'lg': 'var(--radius-lg, 8px)', // 大卡片、抽屉
        'xl': 'var(--radius-xl, 12px)', // 特大圆角
        '2xl': 'var(--radius-2xl, 16px)',
        '3xl': 'var(--radius-3xl, 24px)', // 胶囊场景
      },
      // 阴影：尺寸与颜色对齐 antd token（boxShadow / boxShadowCard / boxShadowTertiary），
      // 各端可用 --shadow-* 变量覆盖
      // 注意：值为 var() 后 `shadow-{color}` 着色组合会失效，需要彩色阴影时请整体覆盖对应 --shadow-* 变量
      boxShadow: {
        // antd boxShadow：基础浮层阴影，弹窗、下拉、气泡、Tooltip 等悬浮层
        DEFAULT: 'var(--shadow, 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05))',
        // antd boxShadowSecondary：次级浮层阴影，卡片、Message、Notification 等（antd 当前版本与 boxShadow 同值）
        secondary: 'var(--shadow-secondary, 0 6px 16px 0 rgba(0, 0, 0, 0.08), 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 9px 28px 8px rgba(0, 0, 0, 0.05))',
        // antd boxShadowCard：卡片悬停浮起
        card: 'var(--shadow-card, 0 1px 2px -2px rgba(0, 0, 0, 0.16), 0 3px 6px 0 rgba(0, 0, 0, 0.12), 0 5px 12px 4px rgba(0, 0, 0, 0.09))',
        // antd boxShadowTertiary：最轻一档，贴底元素、极弱分层暗示
        tertiary: 'var(--shadow-tertiary, 0 1px 2px 0 rgba(0, 0, 0, 0.05), 0 1px 6px -1px rgba(0, 0, 0, 0.03), 0 2px 4px 0 rgba(0, 0, 0, 0.03))',
      },
      transitionDuration: {
        fast: 'var(--motion-duration-fast, 100ms)', // 微反馈：hover 变色
        mid: 'var(--motion-duration-mid, 200ms)', // 常规过渡：展开/收起
        slow: 'var(--motion-duration-slow, 300ms)', // 大幅位移：抽屉、页面级过渡
      },
      fontFamily: {
        // 价格数字字体
        price: ['avenir-heavy', '"PingFang SC"', 'helvetica neue', 'arial', 'sans-serif'],
      },
    },
  },
  plugins: [
    sharedPlugin,
    // 内置图标选择器（icon-[tdesign--xxx] / icon-[weui--xxx] / icon-[lucide--xxx] / icon-[tabler--xxx] / icon-[ri--xxx]），其他图标集由使用方自行追加 addIconSelectors
    addIconSelectors(['tdesign', 'weui', 'lucide', 'tabler', 'ri']),
  ],
} satisfies Partial<Config>

export default preset
