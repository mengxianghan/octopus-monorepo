<script setup lang="ts">
</script>

<template>
  <y-container :classes="{ body: 'flex flex-col items-center justify-center px-5 py-10' }">
    <view class="text-xl text-gray-900 font-semibold">
      登录
    </view>
    <view class="mt-2 text-sm text-gray-500">
      模板占位页：路由守卫在页面声明 meta.requiresAuth 且未登录时重定向到此
    </view>
  </y-container>
</template>

<style scoped lang="scss">
</style>
