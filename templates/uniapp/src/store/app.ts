import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const completed = ref(false)

  function init() {
    return new Promise((resolve) => {
      ;(async () => {
        await Promise.all([])
        completed.value = true

        resolve(true)
      })()
    })
  }

  return { completed, init }
})
