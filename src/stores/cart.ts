import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api'
import type { CartItem } from '@/types'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const loading = ref(false)

  const total = computed(() =>
    items.value.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0),
  )

  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))

  async function fetchCart() {
    loading.value = true
    try {
      const { data } = await api.get('/cart')
      items.value = data.cart?.items ?? []
    } catch {
      // Don't clear items on failure — keep showing what we have
    } finally {
      loading.value = false
    }
  }

  async function addItem(productId: number, quantity: number = 1) {
    const { data } = await api.post(`/cart/${productId}`, { quantity })
    await fetchCart()
    return data
  }

  async function updateItem(productId: number, quantity: number) {
    const { data } = await api.put(`/cart/${productId}`, { quantity })
    await fetchCart()
    return data
  }

  async function removeItem(productId: number) {
    await api.delete(`/cart/${productId}`)
    await fetchCart()
  }

  async function checkout(payload?: { promo_code?: string }) {
    const { data } = await api.post('/checkout', payload || {})
    items.value = []
    return data
  }

  return { items, loading, total, count, fetchCart, addItem, updateItem, removeItem, checkout }
})
