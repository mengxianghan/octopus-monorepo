<script setup lang="ts">
import type { ListInstance } from '@octopus/components/uniapp'
import { onReachBottom } from '@dcloudio/uni-app'
import { ref } from 'vue'

interface DemoItem {
  id: number
  title: string
}

const PAGE_SIZE = 20
const TOTAL_PAGES = 5

const listRef = ref<ListInstance>()

const items = ref<DemoItem[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
const page = ref(0)
const failedOnce = ref(false)
const requestCount = ref(0)

function loadData() {
  const nextPage = page.value + 1
  requestCount.value += 1
  setTimeout(() => {
    // 第 3 页首次加载模拟失败，点击错误文案可重试
    if (nextPage === 3 && !failedOnce.value) {
      failedOnce.value = true
      error.value = true
      loading.value = false
      return
    }
    const start = (nextPage - 1) * PAGE_SIZE
    items.value.push(
      ...Array.from({ length: PAGE_SIZE }, (_, i) => ({
        id: start + i + 1,
        title: `列表项 ${start + i + 1}`,
      })),
    )
    page.value = nextPage
    finished.value = nextPage >= TOTAL_PAGES
    loading.value = false
  }, 600)
}

function reset() {
  items.value = []
  page.value = 0
  finished.value = false
  error.value = false
  failedOnce.value = false
  requestCount.value = 0
  loading.value = true
  loadData()
}

// 组件已通过底部哨兵自动监听加载，此处保留页面触底手动兜底
onReachBottom(() => {
  listRef.value?.reachBottom()
})
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        List · 基础分页与失败重试
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        无需传 container，组件通过底部哨兵自动感知页面滚动；共 {{ TOTAL_PAGES }} 页、每页 {{ PAGE_SIZE }} 条，模拟 600ms 请求，第 3 页首次加载会模拟失败，点击错误文案重试。
      </view>
      <view class="mt-2 flex items-center justify-between">
        <text class="text-xs text-gray-400">
          已请求 {{ requestCount }} 次 · 共 {{ items.length }} 条
        </text>
        <view
          class="text-xs text-primary"
          @click="reset"
        >
          重置演示
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white p-3">
      <y-list
        ref="listRef"
        v-model:loading="loading"
        v-model:error="error"
        :finished="finished"
        :load-data="loadData"
        use-finished-slot
      >
        <view
          v-for="item in items"
          :key="item.id"
          class="mb-2 rounded-lg bg-gray-50 px-4 py-3.5 text-sm text-gray-700"
        >
          {{ item.title }}
        </view>
        <template #finished>
          <view class="py-3 text-center text-xs text-gray-300">
            — 已加载全部 {{ items.length }} 条（自定义 finished 插槽） —
          </view>
        </template>
      </y-list>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
