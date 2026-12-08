<script setup lang="ts">
import { APP_NAME } from '@/constants'

const stack = [
  'Vue 3',
  'Vite',
  'TypeScript',
  'Tailwind CSS',
  'Pinia',
  'uni-app',
  'wot-ui',
]

const commands = [
  { cmd: 'pnpm app uniapp dev', desc: '启动开发' },
  { cmd: 'pnpm app uniapp build prod', desc: '构建' },
  { cmd: 'pnpm create:page uniapp <name>', desc: '生成页面' },
  { cmd: 'pnpm create:component uniapp <name>', desc: '生成组件' },
  { cmd: 'pnpm create:store uniapp <name>', desc: '生成 store' },
]
</script>

<template>
  <y-container :classes="{ body: 'flex flex-col items-center justify-center px-5 py-10' }">
    <image
      src="/static/logo.svg"
      class="h-16 w-16"
    />
    <view class="mt-4 text-xl text-gray-900 font-semibold">
      {{ APP_NAME }}
    </view>
    <view class="mt-1 text-sm text-gray-500">
      模板已就绪，开始构建你的应用
    </view>
    <view class="mt-6 flex flex-wrap justify-center gap-2">
      <text
        v-for="item in stack"
        :key="item"
        class="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
      >
        {{ item }}
      </text>
    </view>
    <view class="mt-6 w-full rounded-lg bg-gray-50 p-4">
      <view class="text-xs text-gray-400">
        在 monorepo 根目录执行
      </view>
      <view
        v-for="item in commands"
        :key="item.cmd"
        class="mt-2 flex items-baseline justify-between gap-3"
      >
        <text class="text-xs text-gray-700">
          {{ item.cmd }}
        </text>
        <text class="shrink-0 text-xs text-gray-400">
          {{ item.desc }}
        </text>
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
