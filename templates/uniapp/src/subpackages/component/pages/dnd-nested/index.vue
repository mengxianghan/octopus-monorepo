<script setup lang="ts">
import { ref } from 'vue'

// 嵌套拖拽：外层活动与内层奖品各自独立排序，互不影响
interface Award {
  id: number
  name: string
}

interface Activity {
  id: number
  name: string
  awards: Award[]
}

let activityId = 3
let awardId = 100

const activities = ref<Activity[]>([
  {
    id: 1,
    name: '周年庆活动',
    awards: [
      { id: 1, name: '台式机' },
      { id: 2, name: '耳机' },
    ],
  },
  {
    id: 2,
    name: '新人训练营',
    awards: [
      { id: 3, name: '笔记本' },
      { id: 4, name: '平板' },
    ],
  },
])

function addActivity() {
  activities.value.push({ id: activityId++, name: `活动 ${activityId - 1}`, awards: [] })
}

function removeActivity(id: number) {
  activities.value = activities.value.filter(item => item.id !== id)
}

function addAward(activity: Activity) {
  activity.awards.push({ id: awardId++, name: `奖品 ${awardId - 100}` })
}

function removeAward(activity: Activity, awardIdToRemove: number) {
  activity.awards = activity.awards.filter(award => award.id !== awardIdToRemove)
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        嵌套拖拽
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        外层活动与内层奖品分别独立排序，两层拖拽互不影响。
      </view>
    </view>

    <view class="flex flex-col gap-3">
      <y-dnd v-model:list="activities">
        <template #default="{ list }">
          <y-dnd-item
            v-for="item in list"
            :key="item.slotKey"
          >
            <view class="rounded-lg bg-white p-4">
              <view class="flex items-center gap-3">
                <y-dnd-handle class="p-1 text-gray-300">
                  <text class="iconify tdesign--drag-move dnd-handle-activity text-lg" />
                </y-dnd-handle>
                <input
                  v-model="item.data.name"
                  class="dnd-activity-name flex-1 text-sm text-gray-900 font-medium"
                >
                <view
                  class="p-1 text-gray-300"
                  @click="removeActivity(item.data.id)"
                >
                  <text class="iconify tdesign--delete text-lg" />
                </view>
              </view>

              <view class="ml-8 mt-1 rounded-lg bg-gray-50 px-3 py-1">
                <y-dnd v-model:list="item.data.awards">
                  <template #default="{ list: awardList }">
                    <y-dnd-item
                      v-for="(award, awardIndex) in awardList"
                      :key="award.slotKey"
                    >
                      <view
                        class="flex items-center gap-3 py-2.5"
                        :class="awardIndex > 0 && 'border-0 border-t border-gray-200 border-solid'"
                      >
                        <y-dnd-handle class="-ml-1 p-1 text-gray-300">
                          <text class="iconify tdesign--drag-move dnd-handle-award text-base" />
                        </y-dnd-handle>
                        <text class="dnd-award-name flex-1 text-xs text-gray-700">
                          {{ award.data.name }}
                        </text>
                        <view
                          class="p-0.5 text-gray-300"
                          @click="removeAward(item.data, award.data.id)"
                        >
                          <text class="iconify tdesign--delete text-base" />
                        </view>
                      </view>
                    </y-dnd-item>
                  </template>
                </y-dnd>
                <view
                  class="dnd-add-award flex items-center gap-1 py-2 text-primary"
                  @click="addAward(item.data)"
                >
                  <text class="iconify tdesign--add text-sm" />
                  <text class="text-xs">
                    新增奖品
                  </text>
                </view>
              </view>
            </view>
          </y-dnd-item>
        </template>
      </y-dnd>

      <view
        class="dnd-add-activity flex items-center justify-center gap-1 rounded-lg border border-primary border-solid py-3 text-primary"
        @click="addActivity"
      >
        <text class="iconify tdesign--add text-base" />
        <text class="text-xs">
          新增活动
        </text>
      </view>
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
