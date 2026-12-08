// 最小 uni 类型声明，避免引入 @dcloudio/types 依赖
declare const getCurrentPages: () => any[]

/**
 * 获取当前页面实例
 */
export function getCurrentPage(): any {
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}
