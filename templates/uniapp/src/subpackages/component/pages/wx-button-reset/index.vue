<script setup lang="ts">
import { ref } from 'vue'

const lastTap = ref('')

function onTap(state: string) {
  lastTap.value = `点击了 ${state} 按钮`
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        wx-button-reset
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        重置微信小程序原生 button 默认样式（灰底 / 圆角 / ::after 边框线），再用 tailwind 类自由定制外观；disabled / loading 行为复用原生属性。
      </view>
      <view class="mt-2 text-xs text-primary">
        {{ lastTap || '尚未点击' }}
      </view>
    </view>

    <view class="rounded-lg bg-white">
      <button class="wx-button-reset">
        按钮
      </button>
      <view class="px-4 py-3.5">
        <view class="text-xs text-gray-400">
          default 默认态
        </view>
        <button
          class="rounded px-4 py-2.5 text-sm text-white bg-primary"
          @click="onTap('default')"
        >
          主要按钮
        </button>
      </view>
      <view class="px-4 py-3.5 border-0 border-t border-gray-100 border-solid">
        <view class="text-xs text-gray-400">
          disabled 禁用态（disabled 属性，点击无响应）
        </view>
        <button
          disabled
          class="rounded px-4 py-2.5 text-sm text-white bg-primary disabled:bg-fill-secondary disabled:text-disabled"
        >
          主要按钮
        </button>
      </view>
      <view class="px-4 py-3.5 border-0 border-t border-gray-100 border-solid">
        <view class="text-xs text-gray-400">
          loading 加载态（loading 属性，图标由原生渲染）
        </view>
        <button
          loading
          class="rounded px-4 py-2.5 text-sm text-white bg-primary"
        >
          加载中…
        </button>
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
