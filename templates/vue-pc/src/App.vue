<script setup lang="ts">
import { ConfigProvider } from '@octopus/components/pc'
</script>

<template>
  <a-style-provider layer>
    <config-provider>
      <router-view />
    </config-provider>
  </a-style-provider>
</template>

<style lang="scss">
</style>
