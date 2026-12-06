export const isDef = <T>(value: T): value is NonNullable<T> => value !== null && value !== undefined
