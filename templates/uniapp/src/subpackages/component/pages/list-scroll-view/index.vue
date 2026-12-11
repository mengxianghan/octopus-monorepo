<script setup lang="ts">
import type { ListInstance } from '@octopus/components/uniapp'
import { ref } from 'vue'

interface DemoItem {
  id: number
  title: string
}

const PAGE_SIZE = 10
const TOTAL_PAGES = 5

const listRef = ref<ListInstance>()
const items = ref<DemoItem[]>([])
const loading = ref(false)
const finished = ref(false)
const error = ref(false)
const page = ref(0)

function loadData() {
  const nextPage = page.value + 1
  setTimeout(() => {
    const start = (nextPage - 1) * PAGE_SIZE
    items.value.push(
      ...Array.from({ length: PAGE_SIZE }, (_, i) => ({
        id: start + i + 1,
        title: `局部滚动项 ${start + i + 1}`,
      })),
    )
    page.value = nextPage
    finished.value = nextPage >= TOTAL_PAGES
    loading.value = false
  }, 300)
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        List · 局部 scroll-view 滚动容器
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        传入 container="#demo-local-scroll" 作为局部滚动容器，offset 设为 80px 提前预加载；同时保留 scrolltolower 调用 reachBottom() 兜底。在下方固定高度区域内上下滚动查看。
      </view>
    </view>

    <view class="rounded-lg bg-white p-3">
      <scroll-view
        id="demo-local-scroll"
        scroll-y
        class="h-96 rounded-lg bg-gray-50"
        @scrolltolower="listRef?.reachBottom()"
      >
        <view class="p-3">
          <y-list
            ref="listRef"
            v-model:loading="loading"
            v-model:error="error"
            :finished="finished"
            :load-data="loadData"
            container="#demo-local-scroll"
            :offset="80"
          >
            <view
              v-for="item in items"
              :key="item.id"
              class="mb-2 rounded bg-white px-3 py-3 text-sm text-gray-700"
            >
              {{ item.title }}
            </view>
          </y-list>
        </view>
      </scroll-view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
