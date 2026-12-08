/** 校验手机号（含 +86 前缀与座机号） */
export function isPhone(value: string): boolean {
  value = value?.replace?.(/[^-|\d]/g, '')
  return (
    /^((\+86)|(86))?(1)\d{10}$/.test(value) || /^0[0-9-]{10,13}$/.test(value)
  )
}
