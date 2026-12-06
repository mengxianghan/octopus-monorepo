<script setup lang="ts">
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        SafeArea
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        安全区占位组件，高度为 env(safe-area-inset-top / bottom)。
        日常由 Container（safeAreaBottom）与 Fixed（safeAreaInsetBottom）内部消费，
        自定义整页布局时可单独使用。H5 端 inset 为 0，请在小程序或真机（刘海屏 / Home Indicator）查看效果。
      </view>
    </view>

    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="mb-2 text-sm text-gray-900 font-medium">
        position="top"（刘海 / 灵动岛）
      </view>
      <view class="overflow-hidden rounded border border-gray-200 border-solid">
        <y-safe-area
          position="top"
          :classes="{ root: 'bg-blue-100' }"
        />
        <view class="bg-gray-50 px-3 py-2 text-xs text-gray-400">
          ↑ 蓝色区域即顶部安全区占位高度
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white p-4">
      <view class="mb-2 text-sm text-gray-900 font-medium">
        position="bottom"（Home Indicator，默认）
      </view>
      <view class="overflow-hidden rounded border border-gray-200 border-solid">
        <view class="bg-gray-50 px-3 py-2 text-xs text-gray-400">
          ↓ 蓝色区域即底部安全区占位高度
        </view>
        <y-safe-area :classes="{ root: 'bg-blue-100' }" />
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
