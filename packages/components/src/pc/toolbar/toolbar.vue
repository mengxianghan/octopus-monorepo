<script setup lang="ts">
import type { ToolbarProps } from './common'
import { createReusableTemplate } from '@vueuse/core'
import { computed, useSlots } from 'vue'
import { defaultToolbarProps } from './common'

defineOptions({
  name: 'Toolbar',
})

withDefaults(defineProps<ToolbarProps>(), defaultToolbarProps)

const slots = useSlots()

const showExtra = computed(() => !!slots.extra)

const [DefineTemplate, ReuseTemplate] = createReusableTemplate()
</script>

<template>
  <div class="x-toolbar">
    <DefineTemplate>
      <a-row class="x-toolbar">
        <a-col flex="1">
          <slot />
        </a-col>
        <a-col v-if="showExtra">
          <slot name="extra" />
        </a-col>
      </a-row>
    </DefineTemplate>

    <template v-if="useCard">
      <a-card :bordered="false">
        <ReuseTemplate />
      </a-card>
    </template>
    <template v-else>
      <ReuseTemplate />
    </template>
  </div>
</template>

<style lang="scss" scoped></style>
