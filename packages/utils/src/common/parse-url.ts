import { getQueryParams } from './get-query-params'

/**
 * 解析 URL
 */
export function parseUrl(url?: string): { pathname?: string, query: Record<string, string> } {
  const [pathname] = url?.split('?') || []
  const query = getQueryParams(url)

  return {
    pathname,
    query,
  }
}
