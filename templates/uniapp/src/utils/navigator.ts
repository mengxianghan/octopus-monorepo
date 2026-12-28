import { router } from '@/router'

/**
 * 页面级导航方法：每个目标页面一个独立导出函数，参数统一为 query 对象（可选字段、便于扩展）。
 * 内部直接调 router.navigateTo / router.reLaunch（@/router 的 uni-vant-router 实例，
 * 原生支持 query 对象，值可为 string / number / 数组，由 router 拼 querystring）。
 * 页面/组件内不拼路径、不内联 navigateTo；新增页面时在此补对应方法，并在 pages.json 注册同名路由。
 */

export function navigateBack() {
  const pages = getCurrentPages()
  if (pages.length === 1) {
    relaunchToIndex()
    return
  }
  router.navigateBack()
}

export function relaunchToIndex() {
  router.reLaunch({
    path: '/pages/index/index',
  })
}

export function navigateTo(path: string) {
  router.navigateTo({
    path,
  })
}

export function navigateToComponentContainer() {
  router.navigateTo({
    path: '/subpackages/component/pages/container/index',
  })
}

export function navigateToComponentNavBar() {
  router.navigateTo({
    path: '/subpackages/component/pages/nav-bar/index',
  })
}

export function navigateToComponentFixed() {
  router.navigateTo({
    path: '/subpackages/component/pages/fixed/index',
  })
}

export function navigateToComponentList() {
  router.navigateTo({
    path: '/subpackages/component/pages/list/index',
  })
}

export function navigateToComponentListAutoFill() {
  router.navigateTo({
    path: '/subpackages/component/pages/list-auto-fill/index',
  })
}

export function navigateToComponentListScrollView() {
  router.navigateTo({
    path: '/subpackages/component/pages/list-scroll-view/index',
  })
}

export function navigateToComponentModal() {
  router.navigateTo({
    path: '/subpackages/component/pages/modal/index',
  })
}

export function navigateToComponentSafeArea() {
  router.navigateTo({
    path: '/subpackages/component/pages/safe-area/index',
  })
}

export function navigateToComponentDnd() {
  router.navigateTo({
    path: '/subpackages/component/pages/dnd/index',
  })
}

export function navigateToComponentDndEditable() {
  router.navigateTo({
    path: '/subpackages/component/pages/dnd-editable/index',
  })
}

export function navigateToComponentDndNested() {
  router.navigateTo({
    path: '/subpackages/component/pages/dnd-nested/index',
  })
}

export function navigateToComponentDndGrid() {
  router.navigateTo({
    path: '/subpackages/component/pages/dnd-grid/index',
  })
}

export function navigateToComponentWxButtonReset() {
  router.navigateTo({
    path: '/subpackages/component/pages/wx-button-reset/index',
  })
}

export function navigateToUserLogin() {
  router.navigateTo({
    path: '/subpackages/user/pages/login/index',
  })
}
