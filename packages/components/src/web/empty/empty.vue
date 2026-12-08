<script setup lang="ts">
import type { EmptyProps, EmptySlots } from './common'
import { FileSearchOutlined } from '@antdv-next/icons'
import { cn } from '@octopus/utils'
import { cloneVNode, computed, h } from 'vue'
import { defaultEmptyProps } from './common'

defineOptions({
  name: 'Empty',
})

const props = withDefaults(
  defineProps<EmptyProps>(),
  defaultEmptyProps,
)

defineSlots<EmptySlots>()

// URL/路径：http(s)://、//、data:/blob:、含 /、或带扩展名 → <img>；其余两段式字符串 → iconify
const ICONIFY_NAME_RE = /^[a-z0-9][a-z0-9-]*(?::|--)[a-z0-9][a-z0-9-]*$/i

function isUrlLike(value: string) {
  return /^(?:https?:)?\/\//.test(value)
    || /^(?:data|blob):/i.test(value)
    || value.includes('/')
    || /\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(value)
}

type ImageKind = 'iconify' | 'url' | 'vnode'

const imageKind = computed<ImageKind>(() => {
  const image = props.image
  if (typeof image === 'string') {
    return !isUrlLike(image) && ICONIFY_NAME_RE.test(image)
      ? 'iconify'
      : 'url'
  }
  // undefined（走默认图标兜底）与 VNode 都渲染 vnode 分支
  return 'vnode'
})

// 'prefix:name' 归一为 'prefix--name'；'prefix--name' 原样（顺序不分前后：两个方向各是独立类名）
const iconifyClass = computed(() =>
  typeof props.image === 'string'
    ? props.image.replace(':', '--')
    : '',
)

// url 分支的 src（imageKind 为独立 computed，TS 无法借此窄化 image 类型）
const urlSrc = computed(() =>
  imageKind.value === 'url' && typeof props.image === 'string'
    ? props.image
    : '',
)

// VNode 分支：cloneVNode 合并尺寸/颜色类；image 未传时兜底默认图标（原因见 common.ts 注释）
const imageClass = computed(() => cn(
  'leading-none text-quaternary',
  props.size === 'small'
    ? 'text-2xl'
    : 'text-4xl',
))

const vnodeImage = computed(() => {
  if (typeof props.image === 'string' || !props.image) {
    return cloneVNode(h(FileSearchOutlined), { class: imageClass.value })
  }
  return cloneVNode(props.image, { class: imageClass.value })
})
</script>

<template>
  <div
    :class="cn('x-empty mx-2 text-center', classes?.root)"
    :style="styles?.root"
  >
    <div
      :class="cn(
        'x-empty-image leading-none text-quaternary',
        size === 'small' ? 'mb-1 text-2xl' : 'mb-2 text-4xl',
        classes?.image,
      )"
      :style="styles?.image"
    >
      <span
        v-if="imageKind === 'iconify'"
        class="iconify"
        :class="iconifyClass"
      />
      <img
        v-else-if="imageKind === 'url'"
        class="x-empty-img"
        :src="urlSrc"
        :alt="description"
      >
      <component
        :is="vnodeImage"
        v-else
      />
    </div>
    <div
      v-if="description"
      :class="cn(
        'x-empty-description text-tertiary',
        size === 'small' ? 'text-xs' : 'text-sm',
        classes?.description,
      )"
      :style="styles?.description"
    >
      {{ description }}
    </div>
    <div
      v-if="$slots.default"
      class="x-empty-footer mt-4"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped lang="scss">
.x-empty {
  // URL 插图高度对齐 antd emptyImgHeight token（small 为 emptyImgHeightSM）
  .x-empty-img {
    height: 100px;
  }

  &.x-empty-small .x-empty-img {
    height: 40px;
  }
}
</style>
