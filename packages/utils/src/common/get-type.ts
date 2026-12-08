/**
 * 获取数据类型
 */
export const getType = (val: unknown): string => Object.prototype.toString.call(val).slice(8, -1).toLowerCase()
