export function getSuffix(filePath: string): string {
  return filePath?.split?.('.')?.pop() || ''
}
