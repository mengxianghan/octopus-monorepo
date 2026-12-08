/**
 * 数字转中文数字
 */
export function number2chinese(num: number): string {
  const chinese = [
    '零',
    '一',
    '二',
    '三',
    '四',
    '五',
    '六',
    '七',
    '八',
    '九',
  ]
  const units = ['', '十', '百', '千', '万']

  if (num === 0)
    return chinese[0]

  if (num < 10)
    return chinese[num]

  let result = ''
  const str = num.toString()
  for (let i = 0; i < str.length; i++) {
    const digit = Number.parseInt(str[i])
    const unit = units[str.length - i - 1]
    if (digit !== 0) {
      result += chinese[digit] + unit
    }
    else if (result.at(-1) !== chinese[0]) {
      result += chinese[0]
    }
  }

  // 处理连续的零
  result = result.replace(/零+/g, '零')
  // 去掉末尾的零
  result = result.replace(/零$/, '')
  // 处理"一十"为"十"
  result = result.replace(/^一十/, '十')

  return result
}
