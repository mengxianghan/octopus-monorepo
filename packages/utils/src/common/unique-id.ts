let counter = 0
const uid = (~~(Math.random() * 10e8)).toString(36)

export function uniqueId(prefix: string = 'octopus-'): string {
  return `${prefix}${uid}-${(++counter).toString(36)}`
}
