<script setup lang="ts">
import { sleep } from '@octopus/utils'
import { showToast } from '@octopus/utils/uniapp'
import { useUserStore } from '@/store'
import { switchTabToIndex } from '@/utils'

const userStore = useUserStore()

async function handleLogin() {
  userStore.setUserInfo({
    username: 'mock-name',
  })
  userStore.setToken('mock-token')
  showToast('登录成功')
  await sleep(1000)
  switchTabToIndex()
}
</script>

<template>
  <container :classes="{ root: 'flex items-center justify-center' }">
    <view @click="handleLogin">
      登录
    </view>
  </container>
</template>

<style scoped lang="scss">

</style>
