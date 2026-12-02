<script setup lang="ts">
import type { UserContext, UserEmits, UserProps, UserSlots } from './common'
import { provide, reactive } from 'vue'
import { defaultUserProps, userContextKey } from './common'

defineOptions({
  name: 'User',
})

withDefaults(
  defineProps<UserProps>(),
  defaultUserProps,
)

defineEmits<UserEmits>()

defineSlots<UserSlots>()

provide<UserContext>(
  userContextKey,
  reactive({}),
)
</script>

<template>
  <div>
    <slot />
  </div>
</template>

<style scoped lang="scss">

</style>
