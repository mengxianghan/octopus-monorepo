import { EventBus } from './event-bus'

export const createEventBus = () => new EventBus()

/** 全局事件总线单例 */
export const emitter = createEventBus()
