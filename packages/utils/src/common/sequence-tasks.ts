import { sleep } from './sleep'

interface SequenceTask {
  duration: number
  callback: () => void
}

/**
 * 依次执行延时回调
 */
export async function sequenceTasks(tasks: SequenceTask[]): Promise<void> {
  for (const { duration, callback } of tasks) {
    callback()
    await sleep(duration)
  }
}
