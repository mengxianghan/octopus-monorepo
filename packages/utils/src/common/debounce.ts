export function debounce(func: (...args: any[]) => any, wait: number) {
  let timeout: ReturnType<typeof setTimeout> | null

  return function (this: any, ...args: any[]) {
    // eslint-disable-next-line ts/no-this-alias
    const context = this

    if (timeout) {
      clearTimeout(timeout)
    }

    timeout = setTimeout(() => {
      func.apply(context, args)
    }, wait)
  }
}
