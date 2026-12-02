import type { Numeric } from './isNumeric'

export class ResponseError extends Error {
  code: Numeric

  constructor(message: string, code: Numeric) {
    super(message)
    this.code = code
    this.name = 'ResponseError'
  }
}
