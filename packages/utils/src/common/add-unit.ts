import { isNumeric } from './is-numeric'

export function addUnit(value: string | number) {
  if (isNumeric(value)) {
    return `${value}px`
  }
  return value
}
