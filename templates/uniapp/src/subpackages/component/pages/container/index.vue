<script setup lang="ts">
import { ref } from 'vue'

const fixedHeight = ref(false)
const safeAreaBottom = ref(true)
const showBackground = ref(false)
const showLongContent = ref(false)
</script>

<template>
  <y-container
    :background-image="showBackground ? '/static/images/demo-banner.png' : undefined"
    :fixed-height="fixedHeight"
    :safe-area-bottom="safeAreaBottom"
    :classes="{ body: 'px-4 py-4', footer: 'border-0 border-t border-gray-100 border-solid bg-white' }"
  >
    <template #header="{ backgroundImage }">
      <view
        v-if="backgroundImage"
        class="px-4 pt-4 text-xs text-white"
      >
        header 插槽收到 backgroundImage：{{ backgroundImage }}
      </view>
    </template>

    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        Container
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        页面骨架容器。本页根节点即 Container，通过下方开关观察各 props 对整页布局的影响。
      </view>
    </view>

    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        开关
      </view>
      <view class="mt-2">
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              fixedHeight
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              高度固定一屏，body 内部滚动（配合长内容观察）
            </view>
          </view>
          <wd-switch v-model="fixedHeight" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              safeAreaBottom
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              容器底部渲染安全区占位（渲染在 footer 之后）
            </view>
          </view>
          <wd-switch v-model="safeAreaBottom" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              backgroundImage
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              全屏顶部背景图，同时透传给 header 插槽
            </view>
          </view>
          <wd-switch v-model="showBackground" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              长内容
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              填充超长内容，对比 fixedHeight 开关的滚动差异
            </view>
          </view>
          <wd-switch v-model="showLongContent" />
        </view>
      </view>
    </view>

    <view
      v-if="showLongContent"
      class="mb-4 rounded-lg bg-white p-4"
    >
      <view class="text-sm text-gray-900 font-medium">
        长内容区
      </view>
      <view
        v-for="i in 20"
        :key="i"
        class="mt-3 h-12 flex items-center justify-center rounded text-xs text-gray-400"
        :class="i % 2 ? 'bg-gray-50' : 'bg-gray-100'"
      >
        内容块 {{ i }}
      </view>
    </view>

    <template #footer>
      <view class="px-4 py-3 text-center text-xs text-gray-400">
        footer 插槽：有 footer 时容器自动 flex 布局、footer 贴底
      </view>
    </template>
  </y-container>
</template>

<style scoped lang="scss">
</style>
