/** 全局默认配置：各应用启动时经 setShowModalDefaults 注入（主题色 confirmColor 等） */
let modalDefaults: Partial<UniApp.ShowModalOptions> = {}

/** 注册 showModal 全局默认值（应用启动时调用一次，如 main.ts）；单次调用传入的同名选项优先 */
export function setShowModalDefaults(defaults: Partial<UniApp.ShowModalOptions>): void {
  modalDefaults = defaults
}

/** 模态弹窗：合并全局默认值，Promise 化返回（success 回调仍照常触发） */
export function showModal(options: UniApp.ShowModalOptions | string): Promise<UniApp.ShowModalRes> {
  const opts = typeof options === 'string'
    ? { content: options }
    : options
  return new Promise((resolve) => {
    uni.showModal({
      ...modalDefaults,
      ...opts,
      success: (res) => {
        opts.success?.(res)
        resolve(res)
      },
    })
  })
}
