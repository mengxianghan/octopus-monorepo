import { EventBus } from './eventBus'

export const createEventBus = () => new EventBus()

/** 全局事件总线单例 */
export const emitter = createEventBus()
