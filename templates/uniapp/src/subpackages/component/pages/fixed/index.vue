<script setup lang="ts">
import type { FixedInstance } from '@octopus/components/uniapp'
import { nextTick, ref } from 'vue'

const bottomFixedRef = ref<FixedInstance>()

const placeholder = ref(true)
const safeAreaInsetBottom = ref(true)
const disabled = ref(false)
const showTop = ref(false)

const tags = ref<string[]>(['标签 1'])

async function addTag() {
  tags.value.push(`标签 ${tags.value.length + 1}`)
  // 内容高度变化后调用 update() 重新计算占位高度
  await nextTick()
  bottomFixedRef.value?.update()
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <y-fixed
      v-if="showTop"
      position="top"
    >
      <view class="bg-primary px-4 py-2.5 text-center text-sm text-white">
        顶部固定工具条（position="top"，自动避开 H5 模拟导航栏）
      </view>
    </y-fixed>

    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        Fixed
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        固定定位容器。页面底部有一个固定的操作栏，滚动页面观察 placeholder 占位与遮挡效果。
      </view>
    </view>

    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        底部操作栏开关
      </view>
      <view class="mt-2">
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              placeholder
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              渲染等高占位；关闭后列表末尾会被操作栏遮挡
            </view>
          </view>
          <wd-switch v-model="placeholder" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              safeAreaInsetBottom
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              padding-bottom: env(safe-area-inset-bottom)
            </view>
          </view>
          <wd-switch v-model="safeAreaInsetBottom" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              disabled
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              取消固定定位，回到文档流
            </view>
          </view>
          <wd-switch v-model="disabled" />
        </view>
        <view class="flex items-center justify-between py-2">
          <view>
            <view class="text-sm text-gray-700">
              顶部工具条
            </view>
            <view class="mt-0.5 text-xs text-gray-400">
              显示 position="top" 的固定条
            </view>
          </view>
          <wd-switch v-model="showTop" />
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        长列表
      </view>
      <view
        v-for="i in 30"
        :key="i"
        class="mt-3 h-12 flex items-center justify-center rounded text-xs text-gray-400"
        :class="i % 2 ? 'bg-gray-50' : 'bg-gray-100'"
      >
        内容块 {{ i }}
      </view>
    </view>

    <y-fixed
      ref="bottomFixedRef"
      :placeholder="placeholder"
      :safe-area-inset-bottom="safeAreaInsetBottom"
      :disabled="disabled"
    >
      <view class="border-0 border-t border-gray-100 border-solid bg-white px-4 py-3">
        <view class="mb-2 flex flex-wrap items-center gap-2">
          <text
            v-for="tag in tags"
            :key="tag"
            class="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500"
          >
            {{ tag }}
          </text>
          <text
            class="text-xs text-primary"
            @click="addTag"
          >
            + 添加内容（调 update() 重算占位）
          </text>
        </view>
        <view class="flex gap-3">
          <view class="h-10 flex flex-1 items-center justify-center rounded-full bg-fill-tertiary text-sm text-body">
            次要操作
          </view>
          <view class="h-10 flex flex-1 items-center justify-center rounded-full bg-primary text-sm text-white">
            主要操作
          </view>
        </view>
      </view>
    </y-fixed>
  </y-container>
</template>

<style scoped lang="scss">
</style>
