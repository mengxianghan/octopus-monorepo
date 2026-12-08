export function query2search(query: Record<string, any>): string {
  return Object.keys(query).map(key => `${key}=${query[key]}`).join('&')
}
