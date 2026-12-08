/**
 * 通过 URL 获取文件名
 */
export const getFileNameByUrl = (url: string): string => url.split('/').pop() || ''
