<script setup lang="ts">
import type { FilterFormProps } from './common'
import { ConfigProvider, Form } from 'antdv-next'
import { h, provide, reactive, toRefs } from 'vue'
import { defaultFilterFormProps, filterFormContextKey } from './common'

defineOptions({
  name: 'FilterForm',
})

const props = withDefaults(
  defineProps<FilterFormProps>(),
  defaultFilterFormProps,
)

provide(
  filterFormContextKey,
  reactive({
    props: toRefs(props),
  }),
)
</script>

<template>
  <ConfigProvider
    :theme="{
      token: {
        controlHeight: 28,
      },
      components: {
        Form: {
          itemMarginBottom: 0,
          verticalLabelPadding: 0,
        },
      },
    }"
  >
    <component
      :is="h(
        Form,
        {
          class: 'flex flex-col gap-2',
          ...$attrs,
          ...props,
        },
        $slots,
      )"
    />
  </ConfigProvider>
</template>
