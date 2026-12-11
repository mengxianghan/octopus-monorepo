<script setup lang="ts">
import { ref } from 'vue'
import { navigateBack } from '@/utils'

const fixedTop = ref(true)
const placeholder = ref(true)
</script>

<template>
  <view>
    <!-- 页面级导航栏：本页 pages.json 配置了 navigationStyle: custom -->
    <y-nav-bar
      title="NavBar"
      :fixed="fixedTop"
      :placeholder="placeholder"
      @click-back="navigateBack"
    />

    <y-container :classes="{ body: 'px-4 py-4' }">
      <view class="mb-4 rounded-lg bg-white p-4">
        <view class="text-sm text-gray-900 font-medium">
          NavBar
        </view>
        <view class="mt-1 text-xs leading-5 text-gray-400">
          自定义导航栏，自动适配状态栏与小程序胶囊按钮（本页需 navigationStyle: custom）。
          顶部导航栏的返回键由 click-back 事件抛出，页面自行决定跳转行为。
        </view>
      </view>

      <view class="mb-4 rounded-lg bg-white p-4">
        <view class="text-sm text-gray-900 font-medium">
          顶部导航栏开关
        </view>
        <view class="mt-2">
          <view class="flex items-center justify-between py-2">
            <view>
              <view class="text-sm text-gray-700">
                fixed
              </view>
              <view class="mt-0.5 text-xs text-gray-400">
                固定定位在页面顶部（z-9999）
              </view>
            </view>
            <wd-switch v-model="fixedTop" />
          </view>
          <view class="flex items-center justify-between py-2">
            <view>
              <view class="text-sm text-gray-700">
                placeholder
              </view>
              <view class="mt-0.5 text-xs text-gray-400">
                渲染等高占位，防止 fixed 时遮挡内容
              </view>
            </view>
            <wd-switch v-model="placeholder" />
          </view>
        </view>
      </view>

      <view class="mb-4 rounded-lg bg-white p-4">
        <view class="mb-2 text-sm text-gray-900 font-medium">
          插槽自定义（left / default / right）
        </view>
        <y-nav-bar :fixed="false">
          <template #left>
            <view class="flex items-center text-xs text-gray-500">
              <text class="iconify tdesign--chevron-left mr-1" />
              返回
            </view>
          </template>
          <view class="text-sm text-primary font-medium">
            自定义标题
          </view>
          <template #right>
            <text class="iconify tdesign--more text-lg text-gray-700" />
          </template>
        </y-nav-bar>
      </view>

      <view class="mb-4 rounded-lg bg-white p-4">
        <view class="mb-2 text-sm text-gray-900 font-medium">
          backgroundImage 背景图
        </view>
        <y-nav-bar
          title="带背景图"
          :fixed="false"
          background-image="/static/images/demo-banner.png"
        />
      </view>

      <view class="rounded-lg bg-white p-4">
        <view class="text-sm text-gray-900 font-medium">
          说明
        </view>
        <view class="mt-1 text-xs leading-5 text-gray-400">
          左侧图标自动区分：页面栈大于 1 显示返回箭头，单页显示首页图标；
          左右内边距在小程序端自动避开胶囊按钮。
        </view>
      </view>
    </y-container>
  </view>
</template>

<style scoped lang="scss">
</style>
