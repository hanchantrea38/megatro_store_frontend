<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import type { Product, Review } from '@/types'

const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()

const product = ref<Product | null>(null)
const relatedProducts = ref<Product[]>([])
const reviews = ref<Review[]>([])
const quantity = ref(1)
const reviewRating = ref(5)
const reviewComment = ref('')
const selectedImage = ref(0)
const addedToCart = ref(false)
const zoomed = ref(false)
const zoomPos = ref({ x: 50, y: 50 })
const promos = ref<any[]>([])
const bannerLoaded = ref(false)

const isWishlisted = computed(() => product.value && wishlist.isWishlisted(product.value.id))

const avgRating = computed(() => {
  if (!product.value?.reviews_count || product.value.reviews_count === 0) return 0
  return Math.round((product.value.reviews_avg_rating ?? 0) * 10) / 10
})

const bannerImage = computed(() => {
  if (!product.value) return ''
  const img = product.value.primary_image || product.value.images?.[0]
  return img ? 'http://localhost:8000/storage/' + img.image : ''
})

onMounted(async () => {
  try {
    const { data } = await api.get(`/products/${route.params.id}`)
    product.value = data.product
    relatedProducts.value = data.related ?? []
    reviews.value = data.product.reviews ?? []
    setTimeout(() => { bannerLoaded.value = true }, 50)
  } catch {}
  try {
    const { data } = await api.get('/promotions')
    promos.value = data
  } catch {}
})

async function toggleWishlist() {
  if (!product.value) return
  if (isWishlisted.value) {
    await wishlist.removeItem(product.value.id)
  } else {
    await wishlist.addItem(product.value.id)
  }
}

async function addToCart() {
  if (!product.value) return
  await cart.addItem(product.value.id, quantity.value)
  addedToCart.value = true
  setTimeout(() => { addedToCart.value = false }, 2000)
}

async function submitReview() {
  if (!product.value) return
  const { data } = await api.post(`/reviews/${product.value.id}`, {
    rating: reviewRating.value,
    comment: reviewComment.value,
  })
  const existingIndex = reviews.value.findIndex((r) => r.user_id === auth.user?.id)
  if (existingIndex !== -1) {
    reviews.value[existingIndex] = data
  } else {
    reviews.value.unshift(data)
  }
  reviewComment.value = ''
  reviewRating.value = 5
}

function handleMouseMove(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const x = ((e.clientX - rect.left) / rect.width) * 100
  const y = ((e.clientY - rect.top) / rect.height) * 100
  zoomPos.value = { x, y }
}

function imageUrl(img: string) {
  return 'http://localhost:8000/storage/' + img
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== LOADING SKELETON ===== -->
    <div v-if="!product" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="h-12 bg-gray-100 rounded-lg animate-pulse w-1/3 mb-8"></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="aspect-[4/3] bg-gray-100 rounded-2xl animate-pulse"></div>
        <div class="space-y-4">
          <div class="h-4 bg-gray-100 rounded animate-pulse w-1/4"></div>
          <div class="h-8 bg-gray-100 rounded animate-pulse w-3/4"></div>
          <div class="h-6 bg-gray-100 rounded animate-pulse w-1/4"></div>
          <div class="h-4 bg-gray-100 rounded animate-pulse w-1/3"></div>
          <div class="h-24 bg-gray-100 rounded animate-pulse"></div>
        </div>
      </div>
    </div>

    <template v-else>
      <!-- ===== HERO BANNER ===== -->
      <section class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 min-h-[60vh] flex items-end">
        <!-- Background image -->
        <div class="absolute inset-0">
          <img v-if="bannerImage" :src="bannerImage"
            class="w-full h-full object-cover opacity-30 scale-105"
            :class="bannerLoaded ? 'scale-100 opacity-40' : 'scale-105 opacity-30'"
            style="transition: all 1.5s cubic-bezier(0.16, 1, 0.3, 1);" />
          <div class="absolute inset-0 bg-gradient-to-t from-indigo-900/90 via-indigo-900/50 to-purple-900/30"></div>
          <div class="absolute inset-0 bg-gradient-to-r from-indigo-900/60 to-transparent"></div>
        </div>

        <!-- Animated orbs -->
        <div class="absolute inset-0 opacity-20">
          <div class="absolute top-1/4 right-1/4 w-80 h-80 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
          <div class="absolute bottom-1/3 left-1/4 w-64 h-64 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1.2s"></div>
        </div>
        <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 32px 32px;"></div>

        <div class="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-16 pt-32">
          <!-- Breadcrumb -->
          <nav class="flex items-center gap-2 text-sm text-white/50 mb-6 animate-fade-in-up">
            <router-link to="/" class="hover:text-white transition-colors">Home</router-link>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
            <router-link to="/products" class="hover:text-white transition-colors">Products</router-link>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
            <span class="text-white/70 font-medium truncate max-w-[200px]">{{ product.name }}</span>
          </nav>

          <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <!-- Left: Product info on banner -->
            <div class="animate-fade-in-up" style="animation-delay: 0.1s">
              <div class="flex items-center gap-3 mb-3 flex-wrap">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 backdrop-blur-sm rounded-full text-xs font-semibold text-white border border-white/10">
                  {{ product.category?.name || 'General' }}
                </span>
                <span v-if="product.stock > 10" class="inline-flex items-center gap-1 px-3 py-1 bg-green-500/20 backdrop-blur-sm rounded-full text-xs font-semibold text-green-300 border border-green-400/20">
                  <span class="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                  In Stock
                </span>
                <span v-else-if="product.stock > 0" class="inline-flex items-center gap-1 px-3 py-1 bg-amber-500/20 backdrop-blur-sm rounded-full text-xs font-semibold text-amber-300 border border-amber-400/20">
                  <span class="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                  Low Stock ({{ product.stock }})
                </span>
                <span v-else class="px-3 py-1 bg-red-500/20 backdrop-blur-sm rounded-full text-xs font-semibold text-red-300 border border-red-400/20">Out of Stock</span>
              </div>
              <h1 class="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight max-w-3xl">{{ product.name }}</h1>
              <div class="flex items-center gap-4 mt-4">
                <p class="text-3xl md:text-4xl font-bold text-white">${{ parseFloat(product.price).toFixed(2) }}</p>
                <div v-if="product.reviews_count" class="flex items-center gap-2">
                  <div class="flex items-center gap-0.5">
                    <span v-for="i in 5" :key="i" class="text-base" :class="i <= Math.round(product.reviews_avg_rating ?? 0) ? 'text-amber-400' : 'text-white/20'">★</span>
                  </div>
                  <span class="text-white/60 text-sm">({{ product.reviews_count }})</span>
                </div>
              </div>
            </div>

            <!-- Right: Quick actions -->
            <div class="flex items-center gap-3 animate-fade-in-up" style="animation-delay: 0.2s">
              <button v-if="auth.isLoggedIn" @click="toggleWishlist"
                class="inline-flex items-center gap-2 px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white text-sm font-semibold hover:bg-white/20 transition-all"
                :class="isWishlisted ? 'bg-red-500/20 border-red-400/30' : ''">
                <svg class="w-4 h-4" :fill="isWishlisted ? 'currentColor' : 'none'" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span class="hidden sm:inline">{{ isWishlisted ? 'Saved' : 'Save' }}</span>
              </button>
              <router-link to="/products"
                class="inline-flex items-center gap-2 px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white/80 text-sm font-medium hover:bg-white/20 hover:text-white transition-all">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
                Back
              </router-link>
            </div>
          </div>
        </div>

        <!-- Wave divider -->
        <div class="absolute bottom-0 left-0 right-0 leading-none">
          <svg viewBox="0 0 1440 80" fill="none" class="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 80V40C240 10 480 0 720 20C960 40 1200 50 1440 30V80H0Z" fill="#f8fafc" opacity="0.95"/>
          </svg>
        </div>
      </section>

      <!-- ===== MAIN CONTENT ===== -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div class="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          <!-- Left Column: Image Gallery (3/5) -->
          <div class="lg:col-span-3 space-y-4">
            <!-- Main Image -->
            <div class="relative bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 group"
              :class="zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'"
              @click="zoomed = !zoomed"
              @mousemove="handleMouseMove">
              <div class="aspect-[4/3] relative overflow-hidden">
                <img v-if="product.images?.[selectedImage]"
                  :src="imageUrl(product.images[selectedImage].image)"
                  class="w-full h-full transition-transform duration-200"
                  :class="zoomed ? 'scale-150' : 'scale-100 object-contain p-4'"
                  :style="zoomed ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%` } : {}" />
                <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                  <svg class="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <div class="absolute bottom-3 right-3 px-2.5 py-1 bg-black/60 backdrop-blur-sm text-white text-xs font-medium rounded-lg">
                  {{ selectedImage + 1 }} / {{ product.images?.length || 1 }}
                </div>
                <button v-if="selectedImage > 0" @click.stop="selectedImage--; zoomed = false"
                  class="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100 hover:scale-105">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button v-if="product.images && selectedImage < product.images.length - 1" @click.stop="selectedImage++; zoomed = false"
                  class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100 hover:scale-105">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>

            <!-- Thumbnails -->
            <div v-if="product.images && product.images.length > 1" class="flex gap-3 overflow-x-auto pb-1">
              <button v-for="(img, index) in product.images" :key="img.id" @click="selectedImage = index; zoomed = false"
                class="relative w-20 h-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-105"
                :class="selectedImage === index ? 'border-indigo-600 ring-2 ring-indigo-200 shadow-md' : 'border-gray-200 hover:border-gray-300'">
                <img :src="imageUrl(img.image)" class="w-full h-full object-cover" />
                <div v-if="selectedImage === index" class="absolute inset-0 bg-indigo-600/5"></div>
              </button>
            </div>
          </div>

          <!-- Right Column: Product Info + Actions (2/5) -->
          <div class="lg:col-span-2">
            <!-- Description -->
            <p class="text-gray-600 leading-relaxed mb-6">{{ product.description || 'No description available.' }}</p>

            <!-- Promotions -->
            <div v-if="promos.length > 0" class="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 mb-6">
              <div class="flex items-center gap-2 mb-2">
                <svg class="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 6L9 17l-5-5" />
                </svg>
                <span class="text-xs font-bold text-amber-700 uppercase tracking-wider">Promo codes</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <div v-for="promo in promos" :key="promo.id"
                  class="inline-flex items-center gap-2 bg-white border border-amber-200 rounded-lg px-3 py-1.5">
                  <span class="text-sm font-extrabold text-amber-800 uppercase">{{ promo.code }}</span>
                  <span class="text-xs font-semibold text-amber-600">
                    {{ promo.type === 'percentage' ? promo.value + '% OFF' : '$' + promo.value + ' OFF' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Add to Cart -->
            <div class="bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <div class="flex flex-col gap-3">
                <div class="flex items-center border-2 border-gray-200 rounded-xl overflow-hidden bg-white w-fit">
                  <button @click="quantity = Math.max(1, quantity - 1)" :disabled="quantity <= 1"
                    class="px-4 py-3 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-40">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" /></svg>
                  </button>
                  <input v-model.number="quantity" type="number" min="1" :max="product.stock"
                    class="w-16 text-center py-3 border-x-2 border-gray-200 font-semibold text-gray-900 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                  <button @click="quantity = Math.min(product.stock, quantity + 1)" :disabled="quantity >= product.stock"
                    class="px-4 py-3 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-40">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                  </button>
                </div>
                <button @click="addToCart" :disabled="product.stock === 0"
                  class="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg active:scale-[0.98] text-base">
                  <template v-if="addedToCart">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
                    Added to Cart!
                  </template>
                  <template v-else>
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" /></svg>
                    Add to Cart — ${{ (parseFloat(product.price) * quantity).toFixed(2) }}
                  </template>
                </button>
              </div>
            </div>

            <!-- Product details accordion -->
            <div class="border-t border-gray-200 pt-6 mt-6 space-y-4">
              <details class="group" open>
                <summary class="flex items-center justify-between cursor-pointer text-gray-900 font-semibold py-2 hover:text-indigo-600 transition-colors">
                  Product Details
                  <svg class="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" /></svg>
                </summary>
                <div class="mt-3 space-y-2 pl-1">
                  <div class="flex items-center gap-2 text-sm">
                    <span class="text-gray-400 w-20">Category</span>
                    <span class="text-gray-700 font-medium">{{ product.category?.name }}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <span class="text-gray-400 w-20">Stock</span>
                    <span class="text-gray-700 font-medium">{{ product.stock }} units</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <span class="text-gray-400 w-20">Reviews</span>
                    <span class="text-gray-700 font-medium">{{ product.reviews_count || 0 }}</span>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== RELATED PRODUCTS ===== -->
      <div v-if="relatedProducts.length > 0" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">Related Products</h2>
            <p class="text-gray-500 text-sm mt-1">More from {{ product?.category?.name || 'this category' }}</p>
          </div>
          <router-link :to="`/products?category_id=${product?.category_id}`"
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
            View All
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          </router-link>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          <div
            v-for="related in relatedProducts"
            :key="related.id"
            class="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
          >
            <router-link :to="`/products/${related.id}`">
              <div class="relative h-44 bg-gray-100 overflow-hidden">
                <img v-if="related.primary_image" :src="'http://localhost:8000/storage/' + related.primary_image.image"
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                  <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <!-- Category badge -->
                <div class="absolute top-3 left-3 z-10">
                  <span class="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 rounded-full shadow-sm border border-white/50">
                    {{ related.category?.name }}
                  </span>
                </div>
                <!-- Hover overlay -->
                <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <!-- Quick view -->
                <div class="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300 z-10">
                  <span class="block w-full text-center py-2 bg-white/95 backdrop-blur-sm text-sm font-semibold text-indigo-600 rounded-xl hover:bg-white transition-colors shadow-lg">
                    View Details
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3 class="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1 text-sm">{{ related.name }}</h3>
                <!-- Rating -->
                <div v-if="related.reviews_count" class="flex items-center gap-1 mt-1">
                  <svg v-for="i in 5" :key="i" class="w-3 h-3" :class="i <= Math.round(related.reviews_avg_rating || 0) ? 'text-amber-400' : 'text-gray-200'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  <span class="text-xs text-gray-400">({{ related.reviews_count }})</span>
                </div>
                <div class="flex items-center justify-between mt-2">
                  <p class="text-base font-bold text-indigo-600">${{ parseFloat(related.price).toFixed(2) }}</p>
                  <span v-if="related.stock > 5" class="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">In Stock</span>
                  <span v-else-if="related.stock > 0" class="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">Low Stock</span>
                </div>
              </div>
            </router-link>
          </div>
        </div>
      </div>

      <!-- ===== REVIEWS SECTION ===== -->
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-bold text-gray-900">Customer Reviews</h2>
            <p class="text-gray-500 text-sm mt-1">{{ reviews.length }} review{{ reviews.length !== 1 ? 's' : '' }}</p>
          </div>
        </div>

        <!-- Write Review -->
        <div v-if="auth.isLoggedIn" class="bg-white rounded-2xl border border-gray-100 p-6 mb-6 shadow-sm animate-fade-in">
          <h3 class="font-semibold text-gray-900 mb-4">Write a Review</h3>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Rating</label>
            <div class="flex gap-1">
              <button v-for="i in 5" :key="i" @click="reviewRating = i"
                class="text-2xl transition-all hover:scale-110"
                :class="i <= reviewRating ? 'text-amber-400' : 'text-gray-200'">
                {{ i <= reviewRating ? '★' : '☆' }}
              </button>
            </div>
          </div>
          <textarea v-model="reviewComment" rows="3" placeholder="Share your thoughts about this product..."
            class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all mb-4 resize-none"></textarea>
          <button @click="submitReview" :disabled="!reviewComment.trim()"
            class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-md active:scale-[0.98]">
            Submit Review
          </button>
        </div>

        <!-- Review List -->
        <div v-if="reviews.length > 0" class="space-y-4">
          <div v-for="review in reviews" :key="review.id" class="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between mb-3">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
                  {{ review.user?.name?.charAt(0)?.toUpperCase() || '?' }}
                </div>
                <div>
                  <p class="font-semibold text-gray-900 text-sm">{{ review.user?.name || 'Anonymous' }}</p>
                  <p class="text-xs text-gray-400">{{ new Date(review.created_at).toLocaleDateString() }}</p>
                </div>
              </div>
              <div class="flex gap-0.5">
                <span v-for="i in 5" :key="i" class="text-sm"
                  :class="i <= review.rating ? 'text-amber-400' : 'text-gray-200'">★</span>
              </div>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed">{{ review.comment }}</p>
          </div>
        </div>

        <div v-else class="text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <svg class="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <p class="text-gray-500">No reviews yet. Be the first to review this product!</p>
        </div>
      </div>
    </template>
  </div>
</template>
