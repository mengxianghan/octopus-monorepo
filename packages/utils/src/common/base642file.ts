export function base642file(base64String: string, filename: string): File {
  // 移除 base64 前缀（如果有）
  const base64Data = base64String.replace(/^data:image\/\w+;base64,/, '')

  const byteCharacters = atob(base64Data)
  const byteNumbers = new Uint8Array(byteCharacters.length)

  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i)
  }

  const mimeMatch = base64String.match(/^data:(.*?);base64,/)
  const mimeType = mimeMatch ? mimeMatch[1] : 'application/octet-stream'

  return new File([byteNumbers], filename, { type: mimeType })
}
