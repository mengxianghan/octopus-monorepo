/**
 * 移除参数
 * @param params - 移除的参数名合集
 * @param url
 */
export function removeQueryParams(params: string[] | string = [], url?: string): string {
  const href = url || window.location.href
  const [origin, search = ''] = href.split('?')

  if (search) {
    let query = ''
    search.split('&').forEach((paramsStr) => {
      const [key, value] = paramsStr.split('=')
      const flag = Array.isArray(params)
        ? !params.includes(key)
        : key !== params
      if (flag) {
        query += `${query ? '&' : ''}${key}=${value}`
      }
    })
    return query
      ? `${origin}?${query}`
      : origin
  }
  else {
    return href
  }
}
