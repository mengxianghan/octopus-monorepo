interface List2TreeOptions {
  parentValue?: string | number
  fieldNames?: { key?: string, children?: string, parentKey?: string }
}

/**
 * 线形结构转树形结构
 */
export function list2tree<T extends Record<string, any>>(data: T[] = [], options?: List2TreeOptions): T[] {
  const { parentValue = '0', fieldNames = { key: 'id', children: 'children', parentKey: 'parentId' } } = options || {}
  const result: T[] = []

  data.forEach((item) => {
    if (item[fieldNames.parentKey!] === parentValue) {
      const children = list2tree(data, {
        parentValue: item[fieldNames.key!],
        fieldNames,
      })
      if (children.length) {
        ;(item as Record<string, any>)[fieldNames.children!] = children
      }
      result.push(item)
    }
  })

  return result
}
