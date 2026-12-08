interface Tree2ListOptions {
  fieldNames?: { children?: string }
}

/**
 * 树形结构转线形结构
 */
export function tree2list<T extends Record<string, any>>(data: T[] = [], options?: Tree2ListOptions): T[] {
  const { fieldNames = { children: 'children' } } = options || {}
  const result: T[] = []

  if (!Array.isArray(data))
    return result

  data.forEach((item) => {
    result.push(item)
    const children = item[fieldNames.children!]
    if (children && children.length) {
      result.push(...tree2list(children as T[], options))
    }
  })

  return result
}
