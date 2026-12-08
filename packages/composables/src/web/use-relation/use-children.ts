import type { ComponentInternalInstance, ComponentPublicInstance, InjectionKey } from 'vue'
import { getCurrentInstance, provide, reactive } from 'vue'
import { getPublicProxy } from './get-public-proxy'
import { sortChildren } from './sort-children'

export function useChildren<
  Child extends ComponentPublicInstance = ComponentPublicInstance,
  ProvideValue = unknown,
>(key: InjectionKey<ProvideValue>) {
  const publicChildren = reactive([]) as unknown as Child[]
  const internalChildren = reactive([]) as unknown as ComponentInternalInstance[]
  const parent = getCurrentInstance()!

  const linkChildren = (value?: ProvideValue) => {
    const link = (child: ComponentInternalInstance) => {
      if (child.proxy) {
        internalChildren.push(child)
        // 收集 expose 感知的公共实例代理，script setup 子组件 defineExpose 的方法/props 均可达
        publicChildren.push(getPublicProxy(child) as Child)
        sortChildren(parent, publicChildren as unknown as ComponentPublicInstance[], internalChildren)
      }
    }

    const unlink = (child: ComponentInternalInstance) => {
      const index = internalChildren.indexOf(child)
      if (index > -1) {
        publicChildren.splice(index, 1)
        internalChildren.splice(index, 1)
      }
    }

    provide(key, Object.assign({
      link,
      unlink,
      children: publicChildren,
      internalChildren,
    }, value))
  }

  return {
    children: publicChildren,
    linkChildren,
  }
}
