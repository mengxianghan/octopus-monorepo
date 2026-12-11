<script setup lang="ts">
import { ref } from 'vue'

interface DemoItem {
  id: number
  title: string
}

const PAGE_SIZE = 2
const TOTAL_PAGES = 10

const items = ref<DemoItem[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
const page = ref(0)
const requestCount = ref(0)

function loadData() {
  const nextPage = page.value + 1
  requestCount.value += 1
  setTimeout(() => {
    const start = (nextPage - 1) * PAGE_SIZE
    items.value.push(
      ...Array.from({ length: PAGE_SIZE }, (_, i) => ({
        id: start + i + 1,
        title: `自动续载项 ${start + i + 1}`,
      })),
    )
    page.value = nextPage
    finished.value = nextPage >= TOTAL_PAGES
    loading.value = false
  }, 400)
}

function reset() {
  items.value = []
  page.value = 0
  finished.value = false
  error.value = false
  requestCount.value = 0
  loading.value = true
  loadData()
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        List · 首屏不足一屏自动续载
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        每页仅 {{ PAGE_SIZE }} 条、共 {{ TOTAL_PAGES }} 页、模拟 400ms 请求；进入视口或点击重置后，若内容未铺满可视区（哨兵持续可见），会自动连续加载直至铺满或完成。
      </view>
      <view class="mt-2 flex items-center justify-between">
        <text class="text-xs text-gray-400">
          已请求 {{ requestCount }} 次 · 共 {{ items.length }} 条
        </text>
        <view
          class="text-xs text-primary"
          @click="reset"
        >
          重置续载
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white p-3">
      <y-list
        v-model:loading="loading"
        v-model:error="error"
        :finished="finished"
        :load-data="loadData"
      >
        <view
          v-for="item in items"
          :key="item.id"
          class="mb-2 rounded-lg bg-primary/5 px-4 py-3 text-sm text-gray-700"
        >
          {{ item.title }}
        </view>
      </y-list>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
