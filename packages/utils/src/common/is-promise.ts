import { isFunction } from './is-function'
import { isObject } from './is-object'

export const isPromise = <T = any>(value: unknown): value is Promise<T> => isObject(value) && isFunction(value.then) && isFunction(value.catch)
