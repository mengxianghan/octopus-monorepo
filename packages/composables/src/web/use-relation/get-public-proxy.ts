import type { ComponentInternalInstance } from 'vue'
import { isRef, markRaw, unref } from 'vue'

/**
 * 实例 → 公共实例代理 的缓存。
 * 保证同一子组件多次取到同一代理对象（sortChildren 依赖 indexOf 比对身份），
 * 且弱引用不阻碍组件实例回收。不挂到 instance 上，避免污染 Vue 内部对象。
 */
const proxyCache = new WeakMap<ComponentInternalInstance, object>()

/**
 * 取子组件「expose 感知」的公共实例代理。
 *
 * 背景：`<script setup>` 组件的普通 setup 绑定不会代理到 `instance.proxy`
 * （Vue 3.5 `hasSetupBinding` 对 `__isScriptSetup` 短路），父组件经
 * vant useChildren 拿到的 `child.proxy` 访问不到子组件的方法。
 * 本代理惰性读取 `instance.exposed`（setup 期间 link 早于 defineExpose 执行，
 * 不能提前固化 target），先查 exposed（ref 值解包，等价官方 exposeProxy 的
 * `proxyRefs(markRaw(exposed))`），未命中回退 `instance.proxy`（props、`$el` 等可达）。
 *
 * 注意：未实现 ownKeys/getOwnPropertyDescriptor，不要对该代理用 Object.keys / 展开运算。
 */
export function getPublicProxy(instance: ComponentInternalInstance): object {
  const cached = proxyCache.get(instance)
  if (cached) {
    return cached
  }

  const proxy = new Proxy({}, {
    get(_, key) {
      const exposed = instance.exposed
      if (exposed && key in exposed) {
        const value = (exposed as Record<PropertyKey, unknown>)[key]
        return isRef(value)
          ? unref(value)
          : value
      }
      return (instance.proxy as Record<PropertyKey, unknown> | null)?.[key]
    },
    has(_, key) {
      const exposed = instance.exposed
      return (exposed != null && key in exposed)
        || (instance.proxy != null && key in instance.proxy)
    },
  })

  markRaw(proxy)
  proxyCache.set(instance, proxy)
  return proxy
}
