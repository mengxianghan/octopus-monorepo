<script setup lang="ts">
import { ConfigProvider } from '@octopus/components/pc'
</script>

<template>
  <a-style-provider layer>
    <ConfigProvider>
      <router-view />
    </ConfigProvider>
  </a-style-provider>
</template>

<style lang="scss">
</style>
