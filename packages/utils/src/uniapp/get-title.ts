import { getCurrentPage } from './get-current-page'

/**
 * 获取页面标题
 */
export function getTitle(): string | undefined {
  return getCurrentPage()?.$page?.meta?.navigationBar?.titleText
}
