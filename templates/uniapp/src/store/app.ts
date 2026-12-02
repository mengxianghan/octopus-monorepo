import { defineStore } from 'pinia'

interface AppState {
  completed: boolean
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    completed: false,
  }),

  getters: {},

  actions: {
    init() {
      return new Promise((resolve) => {
        ;(async () => {
          await Promise.all([])
          this.completed = true

          resolve(true)
        })()
      })
    },
  },
})
