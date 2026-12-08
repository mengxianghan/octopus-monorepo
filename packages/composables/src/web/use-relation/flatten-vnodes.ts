import type { VNode, VNodeNormalizedChildren } from 'vue'
import { isVNode } from 'vue'

export function flattenVNodes(children: VNodeNormalizedChildren): VNode[] {
  const result: VNode[] = []

  const traverse = (children: VNodeNormalizedChildren) => {
    if (Array.isArray(children)) {
      children.forEach((child) => {
        if (isVNode(child)) {
          result.push(child)

          if (child.component?.subTree) {
            result.push(child.component.subTree)
            traverse(child.component.subTree.children)
          }

          if (child.children) {
            traverse(child.children as VNodeNormalizedChildren)
          }
        }
      })
    }
  }

  traverse(children)

  return result
}
