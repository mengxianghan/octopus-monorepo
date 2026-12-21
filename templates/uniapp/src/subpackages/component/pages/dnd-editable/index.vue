<script setup lang="ts">
import { ref } from 'vue'

// 动态增删：展示列表项增删后拖拽依然正常（key 稳定、组件正确注册/注销）
interface EditableItem {
  id: number
  text: string
}

const editableItems = ref<EditableItem[]>([
  { id: 1, text: '晨会同步昨日进展' },
  { id: 2, text: '更新项目排期表' },
  { id: 3, text: '预习新人 onboarding 材料' },
])
let editableId = 4

function addEditableItem() {
  editableItems.value.push({ id: editableId++, text: '' })
}

function removeEditableItem(id: number) {
  editableItems.value = editableItems.value.filter(item => item.id !== id)
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        动态增删
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        新增、删除列表项后继续拖拽，验证 key 稳定与节点注册/注销；行内输入框可正常编辑。
      </view>
    </view>

    <view class="rounded-lg bg-white">
      <y-dnd v-model:list="editableItems">
        <template #default="{ list }">
          <y-dnd-item
            v-for="(item, index) in list"
            :key="item.slotKey"
          >
            <view
              class="flex items-center gap-3 px-4 py-3"
              :class="index > 0 && 'border-0 border-t border-gray-100 border-solid'"
            >
              <y-dnd-handle class="p-1 text-gray-300">
                <text class="iconify tdesign--drag-move dnd-handle-editable text-lg" />
              </y-dnd-handle>
              <input
                v-model="item.data.text"
                class="flex-1 text-sm text-gray-900"
                placeholder="请输入内容"
              >
              <view
                class="p-1 text-gray-300"
                @click="removeEditableItem(item.data.id)"
              >
                <text class="iconify tdesign--delete text-lg" />
              </view>
            </view>
          </y-dnd-item>
        </template>
      </y-dnd>
      <view
        class="dnd-add-editable flex items-center justify-center gap-1 border-0 border-t border-gray-100 border-solid py-3 text-primary"
        @click="addEditableItem"
      >
        <text class="iconify tdesign--add text-base" />
        <text class="text-xs">
          新增一项
        </text>
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
