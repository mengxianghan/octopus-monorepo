export function showToast(options: UniApp.ShowToastOptions | string) {
  const opts = typeof options === 'string'
    ? { title: options }
    : options
  uni.showToast({
    duration: 1500,
    mask: true,
    icon: 'none',
    ...opts,
  })
}
