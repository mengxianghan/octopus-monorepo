export function showModal(options: UniApp.ShowModalOptions | string) {
  const opts = typeof options === 'string' ? { content: options } : options
  uni.showModal({
    ...opts,
  })
}
