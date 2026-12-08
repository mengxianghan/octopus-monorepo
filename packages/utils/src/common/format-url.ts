import { query2search } from './query2search'

/**
 * 格式化 URL
 */
export function formatUrl({ pathname, query }: { pathname: string, query?: Record<string, any> }): string {
  const search = query2search(query || {})
  const delimiter = search ? '?' : ''

  return `${pathname}${delimiter}${search}`
}
