<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useWishlistStore } from '@/stores/wishlist'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'

const wishlist = useWishlistStore()
const cart = useCartStore()
const auth = useAuthStore()
const addingToCart = ref<Record<number, boolean>>({})
const pageLoaded = ref(false)

onMounted(() => {
  if (auth.isLoggedIn) wishlist.fetchWishlist()
  setTimeout(() => { pageLoaded.value = true }, 100)
})

async function addToCart(productId: number) {
  addingToCart.value[productId] = true
  try {
    await cart.addItem(productId, 1)
    await wishlist.removeItem(productId)
  } finally {
    addingToCart.value[productId] = false
  }
}

async function moveAllToCart() {
  for (const item of wishlist.items) {
    addingToCart.value[item.product_id] = true
    try {
      await cart.addItem(item.product_id, 1)
      await wishlist.removeItem(item.product_id)
    } catch {
      addingToCart.value[item.product_id] = false
    }
  }
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO ===== -->
    <section class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-1/4 right-1/3 w-80 h-80 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
        <div class="absolute bottom-1/4 left-1/4 w-64 h-64 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1s"></div>
      </div>
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 40px 40px;"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div class="text-center md:text-left">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/80 mb-5 border border-white/10">
            <span class="w-1.5 h-1.5 bg-red-400 rounded-full animate-pulse"></span>
            Your Saved Items
          </div>
          <h1 class="text-4xl md:text-6xl font-bold text-white leading-tight">
            My <span class="bg-gradient-to-r from-pink-300 via-red-300 to-rose-300 bg-clip-text text-transparent">Wishlist</span>
          </h1>
          <p class="text-white/60 mt-3 max-w-xl mx-auto md:mx-0">
            <template v-if="wishlist.items.length > 0">{{ wishlist.items.length }} item{{ wishlist.items.length !== 1 ? 's' : '' }} saved for later</template>
            <template v-else>Save your favorite items with a tap of the heart</template>
          </p>
        </div>
      </div>

      <div class="absolute bottom-0 left-0 right-0 leading-none">
        <svg viewBox="0 0 1440 60" fill="none" class="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 60V30C240 7.5 480 0 720 15C960 30 1200 37.5 1440 22.5V60H0Z" fill="#f8fafc" opacity="0.95"/>
        </svg>
      </div>
    </section>

    <!-- ===== CONTENT ===== -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <!-- Move All to Cart -->
      <div v-if="wishlist.items.length > 1" class="flex items-center justify-between mb-8">
        <p class="text-sm text-gray-500">
          Showing <span class="font-medium text-gray-700">{{ wishlist.items.length }}</span> saved item{{ wishlist.items.length !== 1 ? 's' : '' }}
        </p>
        <button @click="moveAllToCart" class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
          Move All to Cart
        </button>
      </div>

      <!-- Empty State -->
      <div v-if="wishlist.items.length === 0" class="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div class="relative inline-block mb-6">
          <div class="w-24 h-24 bg-gradient-to-br from-pink-100 to-rose-100 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-12 h-12 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-1">Your wishlist is empty</h3>
        <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">Tap the heart icon on any product to save it here for later. You'll never lose track of the things you love!</p>
        <router-link to="/products" class="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          Browse Products
        </router-link>
      </div>

      <!-- Wishlist Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div
          v-for="(item, index) in wishlist.items"
          :key="item.id"
          class="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          :class="[pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6']"
          :style="{ transition: `all 0.4s ease-out ${index * 0.08}s` }"
        >
          <div class="relative">
            <router-link :to="`/products/${item.product.id}`">
              <div class="relative h-52 bg-gray-100 overflow-hidden">
                <img v-if="item.product.primary_image" :src="'http://localhost:8000/storage/' + item.product.primary_image.image"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                  <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <!-- Stock badge -->
                <div class="absolute top-3 right-3 z-10">
                  <span v-if="item.product.stock > 0" class="flex items-center gap-1 px-2.5 py-1 bg-green-50/90 backdrop-blur-sm text-xs font-medium text-green-700 rounded-full">
                    <span class="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    In Stock
                  </span>
                  <span v-else class="px-2.5 py-1 bg-red-50/90 backdrop-blur-sm text-xs font-medium text-red-600 rounded-full">
                    Out of Stock
                  </span>
                </div>
                <!-- Heard indicator -->
                <div class="absolute top-3 left-3 z-10">
                  <div class="w-8 h-8 bg-pink-500/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg">
                    <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                  </div>
                </div>
                <!-- Hover overlay -->
                <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <!-- Quick View -->
                <div class="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300 z-10">
                  <span class="block w-full text-center py-2.5 bg-white/95 backdrop-blur-sm text-sm font-semibold text-indigo-600 rounded-xl hover:bg-white transition-colors shadow-lg">
                    Quick View
                  </span>
                </div>
              </div>
            </router-link>
          </div>

          <div class="p-4">
            <div class="mb-3">
              <router-link :to="`/products/${item.product.id}`" class="font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1 text-base">
                {{ item.product.name }}
              </router-link>
              <!-- Rating -->
              <div v-if="item.product.reviews_count" class="flex items-center gap-1 mt-1">
                <svg v-for="i in 5" :key="i" class="w-3 h-3" :class="i <= Math.round(item.product.reviews_avg_rating || 0) ? 'text-amber-400' : 'text-gray-200'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                <span class="text-xs text-gray-400">({{ item.product.reviews_count }})</span>
              </div>
              <p class="text-xl font-bold text-indigo-600 mt-1.5">${{ parseFloat(item.product.price).toFixed(2) }}</p>
            </div>
            <div class="flex items-center gap-2">
              <button @click="addToCart(item.product_id)" :disabled="addingToCart[item.product_id]"
                class="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm shadow-indigo-200 hover:shadow-md">
                <svg v-if="!addingToCart[item.product_id]" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                <svg v-else class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                {{ addingToCart[item.product_id] ? 'Adding...' : 'Add to Cart' }}
              </button>
              <button @click="wishlist.removeItem(item.product_id)"
                class="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all group/remove" title="Remove from wishlist">
                <svg class="w-5 h-5 group-hover/remove:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
