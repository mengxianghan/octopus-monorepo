export const isSameValue = (newValue: unknown, oldValue: unknown): boolean => JSON.stringify(newValue) === JSON.stringify(oldValue)
