/**
 * 在之前拼接
 * @description content 内容符合正则条件时将拼接的内容放到内部，否则正常拼接
 */
export function spliceInBefore(content: string, str: string): string {
  // 匹配以 div、p、h 标签开头
  const reg = /^<(div|p|h[1-7])[^>]*>/i

  return reg.test(content)
    ? content.replace(reg, $1 => `${$1}${str}`)
    : `${str}${content}`
}
