/**
 * 下载文件
 */
export function downloadFile(url: string, filename?: string): void {
  const a = document.createElement('a')
  a.href = url
  a.download = filename || url.slice(url.lastIndexOf('/') + 1)
  a.click()
  a.remove()
}

/**
 * 通过 blob 下载文件
 */
export function downloadFileByBlob(data: unknown, filename?: string): void {
  const blob = new Blob([data as BlobPart])
  const url = URL.createObjectURL(blob)
  downloadFile(url, filename)
  URL.revokeObjectURL(url)
}
