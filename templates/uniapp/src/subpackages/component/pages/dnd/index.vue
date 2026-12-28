<script setup lang="ts">
import { ref } from 'vue'

interface TaskItem {
  id: number
  title: string
}

const items = ref<TaskItem[]>([
  { id: 1, title: '整理本周迭代计划' },
  { id: 2, title: '评审拖拽排序交互稿' },
  { id: 3, title: '联调云数据库导入脚本' },
  { id: 4, title: '编写组件单元测试' },
  { id: 5, title: '发布小程序体验版' },
  { id: 6, title: '收集用户反馈并归档' },
])

const lastDrop = ref('')

function onItemDragStart(event: { itemIndex: number }) {
  lastDrop.value = `正在拖拽第 ${event.itemIndex + 1} 项`
}

function onItemDrop(event: { itemIndex: number, insertIndex: number }) {
  lastDrop.value = `第 ${event.itemIndex + 1} 项 → 第 ${event.insertIndex + 1} 位`
}

function resetBasic() {
  items.value.sort((a, b) => a.id - b.id)
  lastDrop.value = ''
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        基础拖拽
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        按住左侧手柄上下拖拽调整顺序，松手后通过 update:list 同步最新顺序。
      </view>
      <view class="mt-2 flex items-center justify-between">
        <text class="text-xs text-gray-400">
          顺序：{{ items.map(item => item.id).join(' / ') }}
        </text>
        <view
          class="text-xs text-primary"
          @click="resetBasic"
        >
          重置
        </view>
      </view>
    </view>

    <view class="rounded-lg bg-white">
      <y-dnd
        v-model:list="items"
        @item-drag-start="onItemDragStart"
        @item-drop="onItemDrop"
      >
        <template #default="{ list }">
          <y-dnd-item
            v-for="(item, index) in list"
            :key="item.slotKey"
            :classes="{ active: 'scale-[1.02] rounded-lg bg-primary/10' }"
            :styles="{ active: { boxShadow: '0 4px 16px rgb(0 0 0 / 0.12)' } }"
          >
            <view
              class="flex items-center gap-3 px-4 py-3.5"
              :class="index > 0 && 'border-0 border-t border-gray-100 border-solid'"
            >
              <y-dnd-handle class="p-1 text-gray-300">
                <text class="iconify tdesign--drag-move dnd-handle-basic text-lg" />
              </y-dnd-handle>
              <view class="flex-1">
                <view class="text-sm text-gray-900 font-medium">
                  {{ item.data.title }}
                </view>
              </view>
              <text class="text-xs text-gray-300">
                #{{ item.data.id }}
              </text>
            </view>
          </y-dnd-item>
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
