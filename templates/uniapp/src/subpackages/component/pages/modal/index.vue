<script setup lang="ts">
import type { ModalInstance, ModalProps } from '@octopus/components/uniapp'
import { ref } from 'vue'

const basicShow = ref(false)
const asyncShow = ref(false)
const slotShow = ref(false)

const imperativeRef = ref<ModalInstance>()

const lastEvent = ref('（尚无）')

function openImperative(options: ModalProps) {
  imperativeRef.value?.open(options)
}

// 点击确定后延迟 1s 才真正关闭
function beforeClose() {
  uni.showLoading({ title: '关闭中…' })
  return new Promise<boolean>((resolve) => {
    setTimeout(() => {
      uni.hideLoading()
      resolve(true)
    }, 1000)
  })
}
</script>

<template>
  <y-container :classes="{ body: 'px-4 py-4' }">
    <view class="mb-4 rounded-lg bg-white p-4">
      <view class="text-sm text-gray-900 font-medium">
        Modal
      </view>
      <view class="mt-1 text-xs leading-5 text-gray-400">
        弹窗组件，支持声明式（v-model:show）与命令式（ref.open）两种用法，内容为 rich-text 渲染。
      </view>
      <view class="mt-2 text-xs text-gray-400">
        最近事件：{{ lastEvent }}
      </view>
    </view>

    <view class="rounded-lg bg-white p-4">
      <view class="mb-3 text-sm text-gray-900 font-medium">
        用法演示
      </view>
      <view class="flex flex-col gap-2.5">
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="basicShow = true"
        >
          声明式 + 富文本内容
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="openImperative({ title: '命令式打开', content: '通过 <b>ref.open(options)</b> 打开，可覆盖任意 props' })"
        >
          命令式 ref.open()
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="openImperative({ title: '单按钮', content: '隐藏取消按钮', showCancelButton: false, confirmButtonText: '我知道了' })"
        >
          单按钮
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="openImperative({ title: '无按钮', content: '只能通过右上角关闭', showConfirmButton: false, showCancelButton: false, closeable: true })"
        >
          无按钮 + closeable
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="openImperative({
            title: 'classes / styles 定制',
            content: '标题、内容、按钮逐语义键定制样式',
            classes: { title: 'text-primary', content: 'text-left' },
            styles: { root: { borderRadius: '24px' }, confirmButton: { background: '#07c160' } },
          })"
        >
          classes / styles 定制
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="asyncShow = true"
        >
          beforeClose 异步拦截
        </view>
        <view
          class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
          @click="slotShow = true"
        >
          自定义 title / footer 插槽
        </view>
      </view>
    </view>

    <!-- 声明式：v-model:show + 富文本内容 + 事件回显 -->
    <y-modal
      v-model:show="basicShow"
      title="声明式弹窗"
      content="支持 <b>HTML</b> 字符串，通过 <span style='color:#1677ff'>rich-text</span> 渲染"
      @confirm="lastEvent = 'confirm（声明式）'"
      @cancel="lastEvent = 'cancel（声明式）'"
    />

    <!-- beforeClose：点击确定 1s 后才允许关闭 -->
    <y-modal
      v-model:show="asyncShow"
      title="异步拦截"
      content="点击确定，1 秒后才真正关闭"
      :before-close="beforeClose"
    />

    <!-- 自定义插槽 -->
    <y-modal
      v-model:show="slotShow"
      @confirm="lastEvent = 'confirm（插槽）'"
      @cancel="lastEvent = 'cancel（插槽）'"
    >
      <template #title>
        <text class="text-primary">
          自定义标题插槽
        </text>
      </template>
      <view class="text-xs text-gray-500">
        内容区也可以使用默认插槽完全自定义
      </view>
      <template #footer>
        <view class="px-6 pb-7">
          <view
            class="h-10 flex items-center justify-center rounded-full bg-primary text-sm text-white"
            @click="slotShow = false"
          >
            自定义 footer 按钮
          </view>
        </view>
      </template>
    </y-modal>

    <!-- 命令式弹窗载体 -->
    <y-modal ref="imperativeRef" />
  </y-container>
</template>

<style scoped lang="scss">
</style>
