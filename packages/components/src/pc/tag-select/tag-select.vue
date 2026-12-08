<script setup lang="ts">
import type { Numeric, TagSelectEmits, TagSelectOption, TagSelectProps } from './common'
import { useChildren } from '@octopus/composables/web'
import { debounce, head } from 'lodash-es'
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { TagSelectItem } from '../tag-select-item'
import { defaultTagSelectProps, TAG_SELECT_KEY } from './common'

defineOptions({
  name: 'TagSelect',
})

const props = withDefaults(defineProps<TagSelectProps>(), defaultTagSelectProps)

const emit = defineEmits<TagSelectEmits>()

const { linkChildren } = useChildren(TAG_SELECT_KEY)

const tagSelectRef = ref()
const contentRef = ref()
const curCollapsed = ref(props.collapsed)
const curValue = ref()
const curCollapsible = ref(false)

const state = reactive<{
  defaultHeight: number
  height: number | null
  observer: ResizeObserver | null
}>({
  defaultHeight: 0,
  height: null,
  observer: null,
})

const rootStyle = computed(() => {
  return {
    height: props.collapsible
      ? (curCollapsed.value
          ? `${state.defaultHeight}px`
          : '')
      : '',
  }
})

watch(
  () => props.modelValue,
  (val) => {
    if (val === curValue.value)
      return
    curValue.value = val
  },
  { immediate: true },
)

watch(
  () => props.collapsed,
  (val) => {
    if (val === curCollapsed.value)
      return
    curCollapsed.value = val
  },
)

watch(
  () => props.collapsible,
  (val) => {
    curCollapsible.value = val
  },
)

onMounted(async () => {
  await nextTick()
  state.defaultHeight = Number.parseInt(window.getComputedStyle(tagSelectRef.value).getPropertyValue('line-height'))
  state.height = tagSelectRef.value.offsetHeight

  if (props.collapsible) {
    state.observer = new ResizeObserver(
      debounce((entries: ResizeObserverEntry[]) => {
        const entry = head(entries)
        const { contentRect } = entry || {}
        curCollapsible.value = !!contentRect && contentRect.height > state.defaultHeight
      }, 100),
    )

    state.observer.observe(contentRef.value)
  }
})

onBeforeUnmount(() => {
  state.observer?.unobserve?.(contentRef.value)
  state.observer = null
})

/**
 * 展开收起
 */
function handleCollapse() {
  curCollapsed.value = !curCollapsed.value
  emit('update:collapsed', curCollapsed.value)
  emit('collapse', curCollapsed.value)
}

/**
 * 选择
 */
function onSelect(value: Numeric) {
  const { multiple, options } = props
  const record = options?.find(item => item.value === value)
  const isUnlimited = record?.unlimited

  // 多选
  if (multiple) {
    curValue.value = Array.isArray(curValue.value)
      ? curValue.value
      : []
    const index = curValue.value?.indexOf(value)
    const unlimitedOptions = options?.filter(item => item.unlimited)

    if (isUnlimited) {
      // 点击的是不限选项，清空已选
      curValue.value = []
    }
    else {
      // 点击的是其他，从已选中将不限选项移除
      unlimitedOptions?.forEach((item) => {
        const index = curValue.value?.indexOf(item.value)
        if (index > -1) {
          curValue.value.splice(index, 1)
        }
      })
    }

    if (index === -1) {
      curValue.value?.push(value)
    }
    else {
      curValue.value?.splice(index, 1)
    }

    // 如果选中项为空，默认选中不限选项
    if (!curValue.value.length) {
      unlimitedOptions?.forEach((item) => {
        if (typeof item.value !== 'undefined') {
          curValue.value.push(item.value)
        }
      })
    }

    trigger()
    return
  }

  curValue.value = value
  trigger()
}

function trigger() {
  const { multiple, options } = props
  let selectedOptions: TagSelectOption | TagSelectOption[] | null

  if (multiple) {
    selectedOptions = options?.filter(item => curValue.value?.includes(item.value))
  }
  else {
    selectedOptions = options?.find(item => item.value === curValue.value) ?? null
  }
  emit('update:modelValue', curValue.value)
  emit('change', curValue.value, selectedOptions)
}

linkChildren({
  onSelect,
  modelValue: computed(() => props.modelValue),
  multiple: computed(() => props.multiple),
})
</script>

<template>
  <div
    ref="tagSelectRef"
    :style="rootStyle"
    class="flex w-full items-start overflow-hidden leading-[var(--ant-control-height)]"
  >
    <div
      ref="contentRef"
      class="flex flex-1 flex-wrap items-start gap-x-2 gap-y-1"
    >
      <slot>
        <TagSelectItem
          v-for="item in options"
          :key="item.value"
          :record="item"
        >
          <slot
            name="option"
            v-bind="item"
          >
            {{ item.label }}
          </slot>
        </TagSelectItem>
      </slot>
    </div>
    <template v-if="curCollapsible">
      <div
        class="flex shrink-0 cursor-pointer items-center px-2"
        @click="handleCollapse"
      >
        <slot
          :collapsed="curCollapsed"
          name="collapse"
        >
          <template v-if="curCollapsed">
            展开
          </template>
          <template v-else>
            收起
          </template>
        </slot>
      </div>
    </template>
  </div>
</template>
