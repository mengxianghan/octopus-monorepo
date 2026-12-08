import { sleep } from './sleep'

/**
 * 在指定时间内从 min 增加到 max
 */
export async function animateValue(min: number, max: number, duration: number, callback: (value: number) => void): Promise<void> {
  const diff = max - min
  let current = min
  const startTime = Date.now()

  while (current !== max) {
    const remaining = duration - (Date.now() - startTime)
    const remainingDiff = max - current
    const step = Math.round(Math.random() * (diff > 0
      ? Math.min(remainingDiff, 1)
      : Math.max(remainingDiff, -1)) * 100) / 100
    current = Math.round(Math.max(min, Math.min(max, current + step)) * 100) / 100
    callback(current)
    await sleep(remaining / Math.abs(remainingDiff / step) || 16)
  }
}
