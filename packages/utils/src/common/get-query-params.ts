/**
 * 获取地址栏参数
 */
export function getQueryParams(url?: string): Record<string, string> {
  const href = url || window.location.href
  const params: Record<string, string> = {}
  const [, search = ''] = href.split('?')
  if (search) {
    search.split('&').forEach((paramsStr) => {
      const [key = '', value = ''] = paramsStr.split('=')
      params[key] = value
    })
  }
  return params
}
