<script setup lang="ts">
import { ref } from 'vue'

interface GridItem {
  id: number
  name: string
  color: string
}

const items = ref<GridItem[]>([
  { id: 1, name: '待办', color: 'bg-blue-50 text-blue-500' },
  { id: 2, name: '日程', color: 'bg-green-50 text-green-500' },
  { id: 3, name: '笔记', color: 'bg-orange-50 text-orange-500' },
  { id: 4, name: '邮件', color: 'bg-purple-50 text-purple-500' },
  { id: 5, name: '收藏', color: 'bg-red-50 text-red-500' },
  { id: 6, name: '相册', color: 'bg-cyan-50 text-cyan-500' },
  { id: 7, name: '文件', color: 'bg-amber-50 text-amber-500' },
  { id: 8, name: '天气', color: 'bg-indigo-50 text-indigo-500' },
  { id: 9, name: '钱包', color: 'bg-pink-50 text-pink-500' },
])

const lastDrop = ref('')

function onItemDrop(event: { itemIndex: number, insertIndex: number }) {
  lastDrop.value = `第 ${event.itemIndex + 1} 格 → 第 ${event.insertIndex + 1} 位`
}

function resetGrid() {
  items.value.sort((a, b) => a.id - b.id)
  lastDrop.value = ''
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        宫格拖拽
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        按住宫格上下左右拖拽换位，其他宫格自动让位；松手后通过 update:list 同步最新顺序。
      </view>
      <view class="mt-2 flex items-center justify-between">
        <text class="text-xs text-gray-400">
          顺序：{{ items.map(item => item.id).join(' / ') }}
        </text>
        <view
          class="text-xs text-primary"
          @click="resetGrid"
        >
          重置
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white p-4">
      <y-dnd
        v-model:list="items"
        direction="grid"
        @item-drop="onItemDrop"
      >
        <template #default="{ list }">
          <view class="grid grid-cols-3 gap-3">
            <y-dnd-item
              v-for="item in list"
              :key="item.slotKey"
            >
              <y-dnd-handle>
                <view
                  class="flex aspect-square flex-col items-center justify-center gap-2 rounded-lg"
                  :class="item.data.color"
                >
                  <text class="iconify tdesign--drag-move dnd-handle-grid text-lg opacity-40" />
                  <text class="dnd-grid-name text-sm font-medium">
                    {{ item.data.name }}
                  </text>
                  <text class="text-[10px] opacity-40">
                    #{{ item.data.id }}
                  </text>
                </view>
              </y-dnd-handle>
            </y-dnd-item>
          </view>
        </template>
      </y-dnd>
    </view>

    <view class="mt-3 rounded-lg bg-white px-4 py-3">
      <text class="text-xs text-gray-400">
        事件状态：{{ lastDrop || '尚未拖拽' }}
      </text>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
