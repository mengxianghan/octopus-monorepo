<script setup lang="ts">
import type { RichContentEmits, RichContentProps, RichContentSlots } from './common'
import { isEmpty, isFunction, spliceInBefore } from '@octopus/utils'
import { nextTick, ref, watch } from 'vue'
import { defaultRichContentProps } from './common'

defineOptions({
  name: 'RichContent',
})

const props = withDefaults(
  defineProps<RichContentProps>(),
  defaultRichContentProps,
)

const emit = defineEmits<RichContentEmits>()

defineSlots<RichContentSlots>()

const html = ref<string>('')

/** 原始内容缓存：prepend 变化时基于它重新拼接，不重新拉取文件 */
let rawContent = ''

watch(
  [
    () => props.url,
    () => props.content,
  ],
  () => {
    if (!isEmpty(props.url)) {
      readFile()
      return
    }
    rawContent = props.content ?? ''
    html.value = formatHTML(rawContent)
    notifyLoaded()
  },
  { immediate: true },
)

// prepend（如题号/分数前缀）变化时用缓存的原始内容重新拼接
watch(() => props.prepend, () => {
  // 文件尚未加载完成时跳过，加载完成时会用最新 prepend 拼接
  if (!isEmpty(props.url) && !rawContent) {
    return
  }
  html.value = formatHTML(rawContent)
})

function readFile() {
  if (!props.url) {
    return
  }
  if (!props.getContent) {
    console.warn('[RichContent] 使用 url 拉取内容时需提供 getContent 方法')
    return
  }
  props.getContent(props.url)
    .then((data) => {
      rawContent = data
      html.value = formatHTML(rawContent)
      notifyLoaded()
    })
    .catch((err) => {
      throw new Error(err)
    })
}

function notifyLoaded() {
  nextTick(() => emit('loaded'))
}

function formatHTML(_html: string) {
  const formatted = isFunction(props.formatter)
    ? props.formatter(_html)
    : _html
  if (isEmpty(props.prepend)) {
    return formatted
  }
  return spliceInBefore(formatted, props.prepend ?? '')
}
</script>

<template>
  <div
    class="rich-content"
    :class="classes?.root"
    :style="styles?.root"
  >
    <template v-if="!isEmpty(html)">
      <div v-html="html" />
    </template>
    <template v-else>
      <slot name="empty" />
    </template>
  </div>
</template>

<style scoped lang="scss">
.rich-content {
  word-break: break-word;
  hyphens: auto;
  overflow: hidden;

  :deep(img) {
    max-width: 100%;
  }

  :deep(table) {
    max-width: 100%;
  }

  :deep(i + img) {
    margin-left: 3px;
  }
}
</style>
