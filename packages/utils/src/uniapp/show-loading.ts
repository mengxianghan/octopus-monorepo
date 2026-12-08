export function showLoading(options?: UniApp.ShowLoadingOptions | string) {
  const opts = typeof options === 'string'
    ? { title: options }
    : options
  uni.showLoading({
    mask: true,
    ...(opts || {}),
  })
}
