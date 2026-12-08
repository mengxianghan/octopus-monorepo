import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { STORAGE_TOKEN, STORAGE_USER_INFO } from '@/constants'
import { storage } from '@/utils/storage'

interface UserInfo {
  username: string
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(storage.getItem(STORAGE_TOKEN, ''))
  const userInfo = ref<UserInfo | null>(storage.getItem(STORAGE_USER_INFO, null))

  const isLogin = computed(() => !!token.value)

  function setUserInfo(value: UserInfo | null) {
    userInfo.value = value
    storage.setItem(STORAGE_USER_INFO, value)
  }

  function setToken(value: string) {
    token.value = value
    storage.setItem(STORAGE_TOKEN, value)
  }

  function logout() {
    setUserInfo(null)
    setToken('')
  }

  return {
    token,
    userInfo,
    isLogin,
    setUserInfo,
    setToken,
    logout,
  }
})
