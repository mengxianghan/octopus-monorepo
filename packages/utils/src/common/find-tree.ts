import { get, isMatch } from 'lodash-es'

interface FindTreeFieldNames {
  key?: string
  children?: string
}

/**
 * 从树型结构中查找对应数据
 */
export function findTree<T extends Record<string, any>>(
  data: T[],
  value: string | Record<string, any>,
  callback: (item: T, index: number, array: T[], path: T[]) => void,
  fieldNames: FindTreeFieldNames = { key: 'id', children: 'children' },
  path: T[] = [],
): void {
  data.forEach((item, index, array) => {
    if (typeof value === 'object'
      ? isMatch(item, value)
      : item[fieldNames.key!] === value) {
      return callback(item, index, array, [...path, item])
    }
    if (get(item, fieldNames.children!)) {
      return findTree(get(item, fieldNames.children!), value, callback, fieldNames, [...path, item])
    }
  })
}
