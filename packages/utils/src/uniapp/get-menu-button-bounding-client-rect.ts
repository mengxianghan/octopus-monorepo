let menuButtonBoundingClientRect: UniApp.GetMenuButtonBoundingClientRectRes | null = null

/**
 * 获取胶囊按钮信息（模块级缓存）
 * 仅小程序端有该 API，其他端返回 null（包产物中的条件编译注释不保证被处理，用 try/catch 兜底）
 */
export function getMenuButtonBoundingClientRect(): UniApp.GetMenuButtonBoundingClientRectRes | null {
  // #ifdef MP
  if (!menuButtonBoundingClientRect) {
    try {
      menuButtonBoundingClientRect = uni.getMenuButtonBoundingClientRect()
    }
    catch {
      // 非小程序端无此 API
    }
  }
  // #endif

  return menuButtonBoundingClientRect
}
