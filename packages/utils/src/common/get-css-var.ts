/**
 * 读取 CSS 变量值（带 trim）
 */
export function getCssVar<T extends string | number | undefined = string>(name: string): T {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() as unknown as T
}
