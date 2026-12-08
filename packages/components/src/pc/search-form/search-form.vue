<script setup lang="ts">
import type { FormInstance } from 'antdv-next'
import type { NamePath, SearchFormProps } from './common'
import { createReusableTemplate } from '@vueuse/core'
import { Card, Form } from 'antdv-next'
import { useTemplateRef } from 'vue'
import { Grid } from '../grid'
import { defaultSearchFormProps } from './common'

defineOptions({
  name: 'SearchForm',
})

withDefaults(defineProps<SearchFormProps>(), defaultSearchFormProps)

const formRef = useTemplateRef<FormInstance | null>('form')

const [DefineTemplate, ReuseTemplate] = createReusableTemplate()

defineExpose({
  resetFields: (nameList?: NamePath) => formRef.value?.resetFields(nameList
    ? [nameList]
    : undefined),
})
</script>

<template>
  <div class="x-search-form">
    <DefineTemplate>
      <Form
        ref="form"
        :label-col="labelCol"
        :wrapper-col="wrapperCol"
        layout="inline"
        :model="model"
      >
        <Grid
          :collapsed="collapsed"
          :collapsed-rows="collapsedRows"
          :columns="columns"
          :gutter="gutter"
        >
          <slot />
        </Grid>
      </Form>
    </DefineTemplate>

    <template v-if="useCard">
      <Card :bordered="bordered">
        <ReuseTemplate />
      </Card>
    </template>
    <template v-else>
      <ReuseTemplate />
    </template>
  </div>
</template>

<style lang="scss" scoped>
.x-search-form {
  :deep(.ant-form-inline) {
    display: block;

    .ant-form-item {
      margin-right: 0;
      margin-bottom: 0;

      .ant-row {
        flex-wrap: nowrap;
      }

      .ant-form-item-label {
        flex-shrink: 0;
      }
    }

    @media (max-width: 575px) {
      .ant-form-item {
        .ant-row {
          flex-wrap: wrap;
        }
      }
    }
  }

  :deep(.ant-form-item-control-input-content) {
    > .ant-input,
    > .ant-select,
    > .ant-picker {
      width: 100%;
    }
  }

  :deep(.ant-card) {
    box-shadow: none;
  }
}
</style>
