/**
 * 秒转时间
 */
export function seconds2duration(value: string | number, defaultValue = '00:00'): string {
  if (!value)
    return defaultValue
  let result: string
  const total = Number.parseInt(String(value))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total / 60) % 60)
  const s = Math.floor(total % 60)
  const hh = h < 10
    ? `0${h}`
    : `${h}`
  const mm = m < 10
    ? `0${m}`
    : `${m}`
  const ss = s < 10
    ? `0${s}`
    : `${s}`
  if (h === 0) {
    result = `${mm}:${ss}`
  }
  else {
    result = `${hh}:${mm}:${ss}`
  }
  return result
}
