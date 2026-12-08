export const isNull = (value: unknown): value is null => Object.prototype.toString.call(value) === '[object Null]'
