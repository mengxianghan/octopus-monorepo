export function isVideo(url: string): boolean {
  return /\.(?:mp4|avi|wmv|mov|flv|swf|3gp|mkv|rmvb|rm)$/.test(url)
}
