export function isImage(url: string): boolean {
  return /\.(?:png|jpg|jpeg|gif|webp|svg|ico)$/.test(url)
}
