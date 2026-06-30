import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'
import type { WishlistItem } from '@/types'

export const useWishlistStore = defineStore('wishlist', () => {
  const items = ref<WishlistItem[]>([])

  async function fetchWishlist() {
    const { data } = await api.get('/wishlists')
    items.value = data
  }

  async function addItem(productId: number) {
    const { data } = await api.post(`/wishlists/${productId}`)
    await fetchWishlist()
    return data
  }

  async function removeItem(productId: number) {
    await api.delete(`/wishlists/${productId}`)
    await fetchWishlist()
  }

  function isWishlisted(productId: number) {
    return items.value.some((item) => item.product_id === productId)
  }

  return { items, fetchWishlist, addItem, removeItem, isWishlisted }
})
