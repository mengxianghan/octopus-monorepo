import { ref } from 'vue'
import { useEventListener } from './use-event-listener'

/**
 * 吸顶状态：页面滚动超过顶部偏移后返回 true
 * @param offset 顶部偏移（如导航高度 + 页面边距）
 */
export function useSticky(offset: number) {
  const isStuck = ref(false)

  function update() {
    isStuck.value = window.scrollY >= offset
  }

  useEventListener('scroll', update, { passive: true })

  update()

  return {
    isStuck,
  }
}
