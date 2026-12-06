export type Numeric = string | number

export const isNumeric = (value: Numeric): value is string => typeof value === 'number' || /^\d+(\.\d+)?$/.test(value)
