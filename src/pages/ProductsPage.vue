<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api'
import type { Product, Category } from '@/types'

const route = useRoute()
const router = useRouter()
const products = ref<Product[]>([])
const categories = ref<Category[]>([])
const selectedCategory = ref(route.query.category_id || '')
const searchQuery = ref(route.query.q || '')
const sortBy = ref(route.query.sort || 'newest')
const loading = ref(true)
const promos = ref<any[]>([])

const hasActiveFilters = computed(() => selectedCategory.value || searchQuery.value)

async function fetchProducts() {
  loading.value = true
  try {
    const params: Record<string, any> = { sort: sortBy.value }
    if (selectedCategory.value) params.category_id = selectedCategory.value
    if (searchQuery.value) {
      const { data } = await api.get(`/products/search/${searchQuery.value}`)
      products.value = data.data
      return
    }
    const { data } = await api.get('/products', { params })
    products.value = data.data
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  try { const { data: p } = await api.get('/promotions'); promos.value = p } catch {}
  const { data } = await api.get('/categories')
  categories.value = data
  await fetchProducts()
})

watch(selectedCategory, () => {
  router.replace({ query: { ...route.query, category_id: selectedCategory.value || undefined, sort: sortBy.value || undefined } })
  fetchProducts()
})

watch(sortBy, () => {
  router.replace({ query: { ...route.query, sort: sortBy.value || undefined } })
  fetchProducts()
})

function search() {
  router.replace({ query: { ...route.query, q: searchQuery.value || undefined, sort: sortBy.value || undefined } })
  fetchProducts()
}

function clearFilters() {
  selectedCategory.value = ''
  searchQuery.value = ''
  sortBy.value = 'newest'
  router.replace({ query: {} })
  fetchProducts()
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO ===== -->
    <section class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
      <div class="absolute inset-0 opacity-20">
        <div class="absolute top-1/4 right-1/4 w-80 h-80 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
        <div class="absolute bottom-1/4 left-1/3 w-64 h-64 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1s"></div>
      </div>
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 40px 40px;"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div class="text-center md:text-left">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/80 mb-5 border border-white/10">
            <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
            {{ promos.length > 0 ? '🔥 Deals & discounts available' : 'Explore our collection' }}
          </div>
          <h1 class="text-4xl md:text-6xl font-bold text-white leading-tight">
            All <span class="bg-gradient-to-r from-yellow-200 via-amber-300 to-orange-300 bg-clip-text text-transparent">Products</span>
          </h1>
          <p class="text-white/60 mt-3 max-w-xl mx-auto md:mx-0">Find your perfect match from our curated product collection</p>
        </div>
      </div>

      <div class="absolute bottom-0 left-0 right-0 leading-none">
        <svg viewBox="0 0 1440 60" fill="none" class="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 60V30C240 7.5 480 0 720 15C960 30 1200 37.5 1440 22.5V60H0Z" fill="#f8fafc" opacity="0.95"/>
        </svg>
      </div>
    </section>

    <!-- ===== FILTER BAR ===== -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
      <div class="bg-white rounded-2xl border border-gray-100 p-5 shadow-lg shadow-gray-200/50">
        <div class="flex flex-col sm:flex-row gap-3">
          <!-- Search -->
          <div class="flex-1 relative">
            <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input v-model="searchQuery" @keyup.enter="search" type="text" placeholder="Search products..."
              class="w-full pl-10 pr-4 py-2.5 border-2 border-gray-100 rounded-xl bg-gray-50 text-gray-900 placeholder:text-gray-400 text-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all hover:border-gray-200" />
          </div>
          <!-- Category filter -->
          <div class="sm:w-48 relative">
            <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
            <select v-model="selectedCategory"
              class="w-full pl-10 pr-4 py-2.5 border-2 border-gray-100 rounded-xl bg-gray-50 text-gray-900 text-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all hover:border-gray-200 appearance-none cursor-pointer">
              <option value="">All Categories</option>
              <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
            </select>
          </div>
          <!-- Sort -->
          <div class="sm:w-44 relative">
            <svg class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7h6M3 12h10M3 17h14" />
            </svg>
            <select v-model="sortBy"
              class="w-full pl-10 pr-4 py-2.5 border-2 border-gray-100 rounded-xl bg-gray-50 text-gray-900 text-sm focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all hover:border-gray-200 appearance-none cursor-pointer">
              <option value="newest">Newest First</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="name_asc">Name: A-Z</option>
              <option value="name_desc">Name: Z-A</option>
            </select>
          </div>
          <!-- Search button -->
          <button @click="search" class="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-sm shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-200">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            Search
          </button>
          <!-- Clear -->
          <button v-if="hasActiveFilters" @click="clearFilters" class="inline-flex items-center justify-center gap-2 px-4 py-2.5 border-2 border-gray-200 text-gray-600 font-semibold rounded-xl hover:border-red-300 hover:text-red-500 hover:bg-red-50 transition-all text-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
            Clear
          </button>
        </div>
      </div>
    </div>

    <!-- ===== CONTENT ===== -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Promo Banner -->
      <div v-if="promos.length > 0" class="mb-8">
        <router-link to="/promotions" class="block group">
          <div class="relative overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 rounded-2xl p-5 shadow-lg shadow-amber-200/40 hover:shadow-xl transition-all duration-300">
            <!-- Decorative elements -->
            <div class="absolute inset-0 opacity-10">
              <div class="absolute -top-10 -right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
              <div class="absolute -bottom-10 -left-10 w-48 h-48 bg-amber-200 rounded-full blur-3xl"></div>
            </div>
            <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 20px 20px;"></div>

            <div class="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <span class="text-2xl">🏷️</span>
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-white/80 uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full">
                      🎯 Special Offers
                    </span>
                    <span class="text-xs font-bold text-amber-200 bg-white/15 px-2 py-0.5 rounded-full animate-pulse">
                      {{ promos.length }} active
                    </span>
                  </div>
                  <p class="text-sm font-bold text-white mt-1.5">
                    ✨ Save big with exclusive discounts — <span class="text-amber-200 underline decoration-white/30 group-hover:decoration-white transition-all">view all promotions</span>
                  </p>
                </div>
              </div>
              <span class="inline-flex items-center gap-1.5 px-4 py-2 bg-white/20 backdrop-blur-sm text-white text-xs font-bold rounded-xl hover:bg-white/30 transition-all shrink-0 group-hover:translate-x-0.5">
                Browse Deals
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
              </span>
            </div>

            <!-- Quick codes preview -->
            <div class="relative flex flex-wrap gap-2 mt-4 pt-4 border-t border-white/15">
              <div v-for="promo in promos.slice(0, 4)" :key="promo.id"
                class="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-xl px-3.5 py-2 hover:bg-white/25 transition-all">
                <span class="text-sm font-extrabold text-white font-mono tracking-wider">{{ promo.code }}</span>
                <span class="text-xs font-bold text-amber-200">
                  {{ promo.type === 'percentage' ? promo.value + '%' : '$' + promo.value }}
                </span>
              </div>
              <div v-if="promos.length > 4" class="inline-flex items-center px-3.5 py-2 text-xs font-bold text-white/70">
                +{{ promos.length - 4 }} more
              </div>
            </div>
          </div>
        </router-link>
      </div>

      <!-- Results bar -->
      <div v-if="!loading" class="flex items-center justify-between mb-6">
        <p class="text-sm text-gray-500">
          Showing <span class="font-medium text-gray-700">{{ products.length }}</span> product{{ products.length !== 1 ? 's' : '' }}
        </p>
        <button v-if="hasActiveFilters" @click="clearFilters" class="text-xs text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
          Reset filters
        </button>
      </div>

      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div v-for="i in 8" :key="i" class="bg-white rounded-xl overflow-hidden border border-gray-100">
          <div class="h-48 bg-gray-100 animate-pulse"></div>
          <div class="p-4 space-y-3">
            <div class="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
            <div class="h-3 bg-gray-100 rounded animate-pulse w-1/2"></div>
            <div class="h-4 bg-gray-100 rounded animate-pulse w-1/4"></div>
          </div>
        </div>
      </div>

      <!-- Products Grid -->
      <div v-else-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        <div
          v-for="product in products"
          :key="product.id"
          class="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
        >
          <router-link :to="`/products/${product.id}`">
            <div class="relative h-48 bg-gray-100 overflow-hidden">
              <img v-if="product.primary_image" :src="'http://localhost:8000/storage/' + product.primary_image.image"
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                <svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>
              <!-- Category badge -->
              <div v-if="product.category" class="absolute top-3 left-3 z-10">
                <span class="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-xs font-medium text-gray-700 rounded-full shadow-sm border border-white/50">
                  {{ product.category.name }}
                </span>
              </div>
              <!-- Stock badge -->
              <div class="absolute top-3 right-3 z-10">
                <span v-if="product.stock > 0" class="flex items-center gap-1 px-2.5 py-1 bg-green-50/90 backdrop-blur-sm text-xs font-medium text-green-700 rounded-full">
                  <span class="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                  In Stock
                </span>
                <span v-else class="px-2.5 py-1 bg-red-50/90 backdrop-blur-sm text-xs font-medium text-red-600 rounded-full">
                  Out of Stock
                </span>
              </div>
              <!-- Hover overlay -->
              <div class="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <!-- Quick view -->
              <div class="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300 z-10">
                <span class="block w-full text-center py-2.5 bg-white/95 backdrop-blur-sm text-sm font-semibold text-indigo-600 rounded-xl hover:bg-white transition-colors shadow-lg">
                  Quick View
                </span>
              </div>
            </div>
            <div class="p-4">
              <h3 class="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{{ product.name }}</h3>
              <!-- Rating -->
              <div v-if="product.reviews_count" class="flex items-center gap-1 mt-1">
                <svg v-for="i in 5" :key="i" class="w-3 h-3" :class="i <= Math.round(product.reviews_avg_rating || 0) ? 'text-amber-400' : 'text-gray-200'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                <span class="text-xs text-gray-400">({{ product.reviews_count }})</span>
              </div>
              <div class="flex items-center justify-between mt-2">
                <p class="text-lg font-bold text-indigo-600">${{ parseFloat(product.price).toFixed(2) }}</p>
                <span v-if="product.stock > 5" class="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">In Stock</span>
                <span v-else-if="product.stock > 0" class="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">Low Stock</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else class="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <span class="text-6xl mb-4 block">🔍</span>
        <h3 class="text-lg font-semibold text-gray-900 mb-1">No products found</h3>
        <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">We couldn't find anything matching your search. Try different keywords or clear your filters.</p>
        <button @click="clearFilters" class="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
          Clear Filters
        </button>
      </div>
    </div>
  </div>
</template>
