<script setup lang="ts">
import { APP_TITLE } from '@/constants'

const stack = [
  'Vue 3',
  'Vite',
  'TypeScript',
  'Tailwind CSS',
  'Pinia',
  'vue-router',
  'antdv-next',
]

const commands = [
  { cmd: 'pnpm app vue-pc dev', desc: '启动开发' },
  { cmd: 'pnpm app vue-pc build prod', desc: '构建' },
  { cmd: 'pnpm create:page vue-pc <name>', desc: '生成页面' },
  { cmd: 'pnpm create:component vue-pc <name>', desc: '生成组件' },
  { cmd: 'pnpm create:store vue-pc <name>', desc: '生成 store' },
]
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 px-6 py-10">
    <div class="w-full max-w-lg rounded-2xl bg-white p-10 shadow-sm">
      <svg
        class="mx-auto h-20 w-20"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 261.76 226.69"
      >
        <path
          fill="#41b883"
          d="M161.096.001l-30.225 52.351L100.647.001H-.005l130.877 226.688L261.749.001z"
        />
        <path
          fill="#34495e"
          d="M161.096.001l-30.225 52.351L100.647.001H52.346l78.526 136.01L209.398.001z"
        />
      </svg>
      <h1 class="mt-5 text-center text-2xl text-gray-900 font-semibold">
        {{ APP_TITLE }}
      </h1>
      <p class="mt-2 text-center text-sm text-gray-500">
        模板已就绪，开始构建你的应用
      </p>
      <div class="mt-8 flex flex-wrap justify-center gap-2">
        <span
          v-for="item in stack"
          :key="item"
          class="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
        >
          {{ item }}
        </span>
      </div>
      <div class="mt-8 rounded-lg bg-gray-50 p-5">
        <p class="text-xs text-gray-400">
          在 monorepo 根目录执行
        </p>
        <div
          v-for="item in commands"
          :key="item.cmd"
          class="mt-2 flex items-baseline justify-between gap-3"
        >
          <code class="text-xs text-gray-700">{{ item.cmd }}</code>
          <span class="shrink-0 text-xs text-gray-400">{{ item.desc }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
