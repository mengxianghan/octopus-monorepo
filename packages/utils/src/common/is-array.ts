export const isArray = (value: unknown): value is Array<unknown> => Object.prototype.toString.call(value) === '[object Array]'
