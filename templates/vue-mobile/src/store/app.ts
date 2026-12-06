import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const complete = ref(false)

  function init() {
    return new Promise((resolve) => {
      if (complete.value) {
        resolve(true)
      }

      ;(async () => {
        complete.value = true

        resolve(true)
      })()
    })
  }

  return { complete, init }
})
