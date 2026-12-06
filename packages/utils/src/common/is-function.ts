export const isFunction = <T extends (...args: any[]) => any>(value: unknown): value is T => typeof value === 'function'
