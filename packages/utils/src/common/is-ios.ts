export function isIOS(): boolean {
  return typeof window !== 'undefined'
    ? /ios|iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase())
    : false
}
