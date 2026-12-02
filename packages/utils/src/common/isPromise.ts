import { isFunction } from './isFunction'
import { isObject } from './isObject'

export const isPromise = <T = any>(value: unknown): value is Promise<T> => isObject(value) && isFunction(value.then) && isFunction(value.catch)
