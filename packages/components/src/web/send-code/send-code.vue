<script setup lang="ts">
import type { SendCodeEmits, SendCodeProps, SendCodeSlots } from './common'
import { onBeforeUnmount, ref } from 'vue'
import { defaultSendCodeProps } from './common'

defineOptions({
  name: 'SendCode',
})

const props = withDefaults(
  defineProps<SendCodeProps>(),
  defaultSendCodeProps,
)

const emit = defineEmits<SendCodeEmits>()

defineSlots<SendCodeSlots>()

const count = ref(0)
const disabled = ref(false)
const timer = ref<ReturnType<typeof setInterval> | null>(null)

function start() {
  disabled.value = true
  count.value = props.seconds
  timer.value = setInterval(() => {
    count.value--
    if (count.value <= 0 && timer.value) {
      reset()
    }
  }, 1000)
  emit('start')
}

function stop() {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
  emit('stop')
}

function reset() {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
  disabled.value = false
  count.value = 0
  emit('reset')
}

onBeforeUnmount(() => {
  if (timer.value) {
    clearInterval(timer.value)
    timer.value = null
  }
})

defineExpose({
  start,
  stop,
  reset,
})
</script>

<template>
  <slot
    :count="count"
    :disabled="disabled"
  />
</template>

<style scoped lang="scss">

</style>
