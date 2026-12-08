<script setup lang="ts">
import type { SearchFormItemProps } from './common'
import { FormItem } from 'antdv-next'
import { h, useAttrs, useSlots } from 'vue'
import { GridItem } from '../grid-item'
import { defaultSearchFormItemProps } from './common'

defineOptions({
  name: 'SearchFormItem',
})

withDefaults(defineProps<SearchFormItemProps>(), defaultSearchFormItemProps)

const slots = useSlots()
const attrs = useAttrs()
</script>

<template>
  <GridItem
    :lg="lg"
    :md="md"
    :offset="offset"
    :sm="sm"
    :span="span"
    :suffix="suffix"
    :xl="xl"
    :xs="xs"
    :xxl="xxl"
    class="x-search-form-item"
  >
    <component
      :is="h(FormItem, {
        ...attrs,
        name,
      }, slots)"
    />
  </GridItem>
</template>

<style lang="scss" scoped></style>
