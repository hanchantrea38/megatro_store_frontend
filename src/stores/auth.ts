import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api'
import type { User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(JSON.parse(localStorage.getItem('user') || 'null'))
  const token = ref<string | null>(localStorage.getItem('token'))

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.is_admin ?? false)

  async function login(email: string, password: string) {
    const { data } = await api.post('/login', { email, password })
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  }

  async function register(name: string, email: string, password: string, password_confirmation: string, phone?: string) {
    const { data } = await api.post('/register', { name, email, password, password_confirmation, phone })
    token.value = data.token
    user.value = data.user
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  }

  function logout() {
    // Clear local state immediately (optimistic logout)
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    // Fire-and-forget the API call — don't block the logout or race with the
    // 401 interceptor. The server will reject the token, which is fine.
    api.post('/logout').catch(() => {})
  }

  async function fetchUser() {
    const { data } = await api.get('/user')
    user.value = data
    localStorage.setItem('user', JSON.stringify(data))
  }

  return { user, token, isLoggedIn, isAdmin, login, register, logout, fetchUser }
})
