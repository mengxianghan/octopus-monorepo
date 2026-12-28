<script setup lang="ts">
import {
  navigateToComponentContainer,
  navigateToComponentDnd,
  navigateToComponentDndEditable,
  navigateToComponentDndGrid,
  navigateToComponentDndNested,
  navigateToComponentFixed,
  navigateToComponentList,
  navigateToComponentListAutoFill,
  navigateToComponentListScrollView,
  navigateToComponentModal,
  navigateToComponentNavBar,
  navigateToComponentSafeArea,
  navigateToComponentWxButtonReset,
} from '@/utils'

const entries = [
  {
    name: 'Container',
    desc: '页面骨架容器：背景图 / 固定高度 / 底部安全区',
    onClick: navigateToComponentContainer,
  },
  {
    name: 'NavBar',
    desc: '自定义导航栏：胶囊自适应 / 插槽 / 背景图',
    onClick: navigateToComponentNavBar,
  },
  {
    name: 'Fixed',
    desc: '固定定位：占位防遮挡 / 安全区 / 动态更新',
    onClick: navigateToComponentFixed,
  },
  {
    name: 'List',
    desc: '滚动加载：页面滚动加载 / 完成 / 失败重试',
    onClick: navigateToComponentList,
  },
  {
    name: 'ListAutoFill',
    desc: '滚动加载：首屏内容不足一屏时自动续载',
    onClick: navigateToComponentListAutoFill,
  },
  {
    name: 'ListScrollView',
    desc: '滚动加载：scroll-view 局部滚动容器（container）',
    onClick: navigateToComponentListScrollView,
  },
  {
    name: 'Modal',
    desc: '弹窗：声明式 / 命令式 / 异步拦截',
    onClick: navigateToComponentModal,
  },
  {
    name: 'SafeArea',
    desc: '安全区占位：刘海 / Home Indicator 适配',
    onClick: navigateToComponentSafeArea,
  },
  {
    name: 'Dnd',
    desc: '拖拽排序：手柄拖拽 / 事件回调 / v-model 同步顺序',
    onClick: navigateToComponentDnd,
  },
  {
    name: 'DndEditable',
    desc: '动态增删：增删后继续拖拽 / 行内编辑',
    onClick: navigateToComponentDndEditable,
  },
  {
    name: 'DndNested',
    desc: '嵌套拖拽：内外两层独立排序',
    onClick: navigateToComponentDndNested,
  },
  {
    name: 'DndGrid',
    desc: '宫格拖拽：横纵向让位 / 最近落点',
    onClick: navigateToComponentDndGrid,
  },
  {
    name: 'wx-button-reset',
    desc: '微信 button 重置：default / disabled / loading 三态',
    onClick: navigateToComponentWxButtonReset,
  },
]
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-3 px-1 text-xs text-gray-400">
      @octopus/components/uniapp
    </view>
    <view class="rounded-lg bg-white">
      <view
        v-for="(item, index) in entries"
        :key="item.name"
        class="flex items-center gap-3 px-4 py-3.5"
        :class="index > 0 && 'border-0 border-t border-gray-100 border-solid'"
        @click="item.onClick"
      >
        <view class="flex-1">
          <view class="text-sm text-gray-900 font-medium">
            {{ item.name }}
          </view>
          <view class="mt-0.5 text-xs text-gray-400">
            {{ item.desc }}
          </view>
        </view>
        <text class="iconify tdesign--chevron-right text-base text-gray-300" />
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
