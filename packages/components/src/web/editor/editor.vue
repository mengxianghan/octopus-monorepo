<script setup lang="ts">
import type { EditorEmits, EditorProps } from './common'
// eslint-disable-next-line import/no-named-default
import { default as TinyEditor } from '@tinymce/tinymce-vue'
import { computed, ref, shallowRef, watch } from 'vue'
import { defaultEditorProps } from './common'

defineOptions({
  name: 'Editor',
})

const props = withDefaults(defineProps<EditorProps>(), defaultEditorProps)
const emit = defineEmits<EditorEmits>()

const editor = shallowRef<any>(null)
const modelValue = ref(props.value)
const initOptions = ref({
  plugins: 'autoresize',
  menubar: false,
  toolbar: false,
  statusbar: false,
  promotion: false,
  branding: false,
  autoresize_bottom_margin: 0,
  autoresize_overflow_padding: 0,
  min_height: 24,
  content_style: `
    body { margin: 4px 8px; font-size: 14px; }
  `,
  setup: (_editor: any) => {
    editor.value = _editor
  },
})
const scriptSrc = computed(() => `${props.libUrl}/tinymce/tinymce.min.js`)

watch(
  () => props.value,
  () => {
    if (props.value === modelValue.value) {
      return
    }
    modelValue.value = props.value
  },
  { immediate: true },
)

watch(
  () => modelValue.value,
  () => {
    onTrigger()
  },
)

function onTrigger() {
  emit('update:value', modelValue.value)
}

function handleBlur() {
  emit('blur')
}

function onFocus() {
  emit('focus', modelValue.value)
}
</script>

<template>
  <div>
    <TinyEditor
      v-model="modelValue"
      :tinymce-script-src="scriptSrc"
      :init="initOptions"
      @focus="onFocus"
      @blur="handleBlur"
    />
  </div>
</template>
