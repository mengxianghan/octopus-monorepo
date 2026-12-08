import type { ComponentInternalInstance, ComponentPublicInstance } from 'vue'
import { flattenVNodes } from './flatten-vnodes'
import { getPublicProxy } from './get-public-proxy'

function findVNodeIndex(vnodes: ReturnType<typeof flattenVNodes>, vnode: ReturnType<typeof flattenVNodes>[number]) {
  let index = vnodes.indexOf(vnode)
  if (index === -1) {
    index = vnodes.findIndex(item =>
      vnode.key !== undefined
      && vnode.key !== null
      && item.type === vnode.type
      && item.key === vnode.key,
    )
  }
  return index
}

/**
 * 按父组件 subtree 中的 vnode 实际渲染顺序重排 children。
 * 映射表必须用 getPublicProxy（而非 item.proxy），与 publicChildren 中的代理身份一致。
 */
export function sortChildren(
  parent: ComponentInternalInstance,
  publicChildren: ComponentPublicInstance[],
  internalChildren: ComponentInternalInstance[],
) {
  const vnodes = flattenVNodes(parent.subTree.children)

  internalChildren.sort((a, b) => findVNodeIndex(vnodes, a.vnode) - findVNodeIndex(vnodes, b.vnode))

  const orderedPublicChildren = internalChildren.map(item => getPublicProxy(item))

  publicChildren.sort((a, b) => {
    const indexA = orderedPublicChildren.indexOf(a)
    const indexB = orderedPublicChildren.indexOf(b)
    return indexA - indexB
  })
}
