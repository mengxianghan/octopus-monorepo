export const isEmpty = (value: unknown): value is '' | null | undefined => value === null || value === undefined || value === ''
