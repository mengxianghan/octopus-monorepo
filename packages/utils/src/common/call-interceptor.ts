import { isPromise } from './is-promise'
import { noop } from './noop'

export type Interceptor = (
  ...args: any[]
) => Promise<boolean> | boolean | undefined | void

interface CallInterceptorOptions {
  args?: unknown[]
  done: () => void
  canceled?: () => void
  error?: () => void
}

export function callInterceptor(
  interceptor: Interceptor | undefined,
  {
    args = [],
    done,
    canceled,
    error,
  }: CallInterceptorOptions,
) {
  if (interceptor) {
    // eslint-disable-next-line prefer-spread
    const returnVal = interceptor.apply(null, args)

    if (isPromise(returnVal)) {
      returnVal
        .then((value) => {
          if (value) {
            done()
          }
          else if (canceled) {
            canceled()
          }
        })
        .catch(error || noop)
    }
    else if (returnVal) {
      done()
    }
    else if (canceled) {
      canceled()
    }
  }
  else {
    done()
  }
}
