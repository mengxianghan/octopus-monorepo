/** 读取根元素上的 CSS 变量值（如 --color-primary） */
export function getPropertyValue<T extends string | number | undefined>(name: string): T {
  return getComputedStyle(document.documentElement).getPropertyValue(name) as unknown as T
}
