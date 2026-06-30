<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api'
import type { Product } from '@/types'

interface CategoryNode {
  id: number
  name: string
  slug: string
  description: string | null
  image: string | null
  level?: number
  products_count?: number
  children?: CategoryNode[]
}

// Friendly emoji + color pairs per category
const categoryIcons: Record<string, { emoji: string; gradient: string; badge: string }> = {
  'computer': { emoji: '💻', gradient: 'from-blue-500 to-cyan-600', badge: 'bg-blue-50 text-blue-600' },
  'electronics': { emoji: '⚡', gradient: 'from-purple-500 to-violet-600', badge: 'bg-purple-50 text-purple-600' },
  'clothing': { emoji: '👕', gradient: 'from-pink-500 to-rose-600', badge: 'bg-pink-50 text-pink-600' },
  'fashion': { emoji: '👗', gradient: 'from-rose-500 to-fuchsia-600', badge: 'bg-rose-50 text-rose-600' },
  'home': { emoji: '🏠', gradient: 'from-amber-500 to-orange-600', badge: 'bg-amber-50 text-amber-600' },
  'garden': { emoji: '🌿', gradient: 'from-emerald-500 to-green-600', badge: 'bg-emerald-50 text-emerald-600' },
  'sports': { emoji: '⚽', gradient: 'from-green-500 to-teal-600', badge: 'bg-green-50 text-green-600' },
  'books': { emoji: '📚', gradient: 'from-yellow-500 to-amber-600', badge: 'bg-yellow-50 text-yellow-600' },
  'toys': { emoji: '🧸', gradient: 'from-orange-500 to-red-600', badge: 'bg-orange-50 text-orange-600' },
  'beauty': { emoji: '💄', gradient: 'from-fuchsia-500 to-pink-600', badge: 'bg-fuchsia-50 text-fuchsia-600' },
  'health': { emoji: '💪', gradient: 'from-teal-500 to-emerald-600', badge: 'bg-teal-50 text-teal-600' },
  'automotive': { emoji: '🚗', gradient: 'from-red-500 to-rose-600', badge: 'bg-red-50 text-red-600' },
  'music': { emoji: '🎵', gradient: 'from-indigo-500 to-blue-600', badge: 'bg-indigo-50 text-indigo-600' },
  'food': { emoji: '🍕', gradient: 'from-orange-500 to-amber-600', badge: 'bg-orange-50 text-orange-600' },
  'phone': { emoji: '📱', gradient: 'from-emerald-500 to-teal-600', badge: 'bg-emerald-50 text-emerald-600' },
  'mobile': { emoji: '📱', gradient: 'from-emerald-500 to-teal-600', badge: 'bg-emerald-50 text-emerald-600' },
  'default': { emoji: '📦', gradient: 'from-indigo-500 to-purple-600', badge: 'bg-indigo-50 text-indigo-600' },
}

function getCategoryStyle(name: string) {
  const key = name?.toLowerCase() || 'default'
  for (const [k, v] of Object.entries(categoryIcons)) {
    if (key.includes(k)) return v
  }
  return categoryIcons['default']
}

const route = useRoute()
const router = useRouter()
const categories = ref<CategoryNode[]>([])
const selectedCategory = ref<CategoryNode | null>(null)
const products = ref<Product[]>([])
const loading = ref(true)
const productsLoading = ref(false)
const showingAllProducts = ref(false)
const previewProductsMap = ref<Record<number, Product[]>>({})
const previewsLoading = ref<Record<number, boolean>>({})
const pageLoaded = ref(false)

const isDetailView = computed(() => !!route.params.id)
onMounted(async () => {
  await fetchCategories()
  setTimeout(() => { pageLoaded.value = true }, 100)
})

watch(() => route.params.id, async (newId, oldId) => {
  if (!newId) {
    selectedCategory.value = null
    products.value = []
    showingAllProducts.value = false
    return
  }
  const id = Number(newId)
  if (isNaN(id)) return

  // Find the category
  const cat = findCategory(id)
  if (!cat) {
    // Maybe we need to fetch it
    try {
      const { data } = await api.get(`/categories/${id}`)
      selectedCategory.value = data as CategoryNode
      await loadCategoryProducts(id)
    } catch {
      router.push('/categories')
    }
    return
  }

  selectedCategory.value = cat

  // Load products for any category — main categories use main_category_id (includes sub-categories),
  // sub-categories use category_id (strict)
  if (cat.level === 0) {
    showingAllProducts.value = true
    await loadAllProducts(id)
  } else {
    showingAllProducts.value = false
    await loadCategoryProducts(id)
  }
})

async function fetchCategories() {
  loading.value = true
  try {
    const { data } = await api.get('/categories')
    categories.value = data
    for (const cat of data) {
      fetchPreviewProducts(cat.id)
    }
  } finally {
    loading.value = false
  }
}

async function fetchPreviewProducts(categoryId: number) {
  previewsLoading.value[categoryId] = true
  try {
    const { data } = await api.get('/products', {
      params: { main_category_id: categoryId, per_page: 4 },
    })
    previewProductsMap.value[categoryId] = (data.data || []).slice(0, 4)
  } catch {
    previewProductsMap.value[categoryId] = []
  } finally {
    previewsLoading.value[categoryId] = false
  }
}

async function loadCategoryProducts(categoryId: number) {
  productsLoading.value = true
  try {
    // Use category_id (strict) — only products from this exact category
    const { data } = await api.get('/products', {
      params: { category_id: categoryId, per_page: 20 },
    })
    products.value = data.data || []
  } finally {
    productsLoading.value = false
  }
}

async function loadAllProducts(categoryId: number) {
  productsLoading.value = true
  showingAllProducts.value = true
  try {
    // Use main_category_id — includes all sub-categories
    const { data } = await api.get('/products', {
      params: { main_category_id: categoryId, per_page: 20 },
    })
    products.value = data.data || []
  } finally {
    productsLoading.value = false
  }
}

function selectCategory(categoryId: number) {
  router.push(`/categories/${categoryId}`)
}

function backToOverview() {
  selectedCategory.value = null
  products.value = []
  showingAllProducts.value = false
  router.push('/categories')
}

function findCategory(id: number, list?: CategoryNode[]): CategoryNode | null {
  const cats = list || categories.value
  for (const cat of cats) {
    if (cat.id === id) return cat
    if (cat.children) {
      const found = findCategory(id, cat.children)
      if (found) return found
    }
  }
  return null
}

function getCategoryTotalProducts(cat: CategoryNode): number {
  let total = cat.products_count || 0
  if (cat.children) {
    for (const child of cat.children) {
      total += child.products_count || 0
      if (child.children) {
        for (const grandchild of child.children) {
          total += grandchild.products_count || 0
        }
      }
    }
  }
  return total
}

function getSubTotalProducts(sub: CategoryNode): number {
  let total = sub.products_count || 0
  if (sub.children) {
    for (const child of sub.children) {
      total += child.products_count || 0
    }
  }
  return total
}

function goToCategory(id: number) {
  router.push(`/categories/${id}`)
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO / BANNER ===== -->
    <section class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 min-h-[50vh] flex items-center">
      <!-- Animated gradient orbs -->
      <div class="absolute inset-0 opacity-25">
        <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
        <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1.2s"></div>
        <div class="absolute top-1/3 right-1/3 w-64 h-64 bg-pink-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 2.4s"></div>
      </div>
      <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 32px 32px;"></div>

      <!-- Floating emoji particles (overview only) -->
      <div v-if="!isDetailView" class="absolute inset-0 overflow-hidden pointer-events-none">
        <span class="absolute text-2xl animate-float" style="left: 8%; top: 15%; animation-delay: 0s; opacity: 0.4;">💻</span>
        <span class="absolute text-2xl animate-float" style="left: 85%; top: 20%; animation-delay: 0.8s; opacity: 0.35;">👕</span>
        <span class="absolute text-2xl animate-float" style="left: 15%; top: 70%; animation-delay: 1.6s; opacity: 0.3;">🎵</span>
        <span class="absolute text-2xl animate-float" style="left: 75%; top: 75%; animation-delay: 2.4s; opacity: 0.35;">🏠</span>
        <span class="absolute text-2xl animate-float" style="left: 50%; top: 10%; animation-delay: 0.4s; opacity: 0.25;">⚡</span>
        <span class="absolute text-2xl animate-float" style="left: 92%; top: 50%; animation-delay: 1.2s; opacity: 0.3;">📚</span>
        <span class="absolute text-2xl animate-float" style="left: 5%; top: 45%; animation-delay: 2s; opacity: 0.25;">🎮</span>
        <span class="absolute text-2xl animate-float" style="left: 60%; top: 80%; animation-delay: 3s; opacity: 0.2;">🧸</span>
      </div>

      <div class="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <!-- OVERVIEW BANNER -->
        <div v-if="!isDetailView" class="text-center">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-sm text-white/80 mb-6 border border-white/10 shadow-lg animate-fade-in-up">
            <span class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            Browse by Category
          </div>
          <h1 class="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.05] tracking-tight animate-fade-in-up" style="animation-delay: 0.1s">
            Shop by
            <br class="md:hidden" />
            <span class="bg-gradient-to-r from-yellow-200 via-amber-300 to-orange-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-gradient-shift">Category</span>
          </h1>
          <p class="text-white/60 mt-4 max-w-2xl mx-auto text-base sm:text-lg md:text-xl leading-relaxed animate-fade-in-up" style="animation-delay: 0.2s">
            Explore our curated collections — pick a category below and drill into exactly what you need
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3 mt-10 animate-fade-in-up" style="animation-delay: 0.3s">
            <div class="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/10">
              <span class="text-sm">{{ categories.length }}</span>
              <span class="text-xs text-white/70">Main Categories</span>
            </div>
            <div class="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/10">
              <span class="text-sm">{{ categories.reduce((sum, c) => sum + (c.children?.length || 0), 0) }}</span>
              <span class="text-xs text-white/70">Sub-Categories</span>
            </div>
            <div class="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/10">
              <span class="text-sm">{{ categories.reduce((sum, c) => sum + getCategoryTotalProducts(c), 0) }}</span>
              <span class="text-xs text-white/70">Total Products</span>
            </div>
          </div>
          <div v-if="categories.length > 0" class="flex flex-wrap items-center justify-center gap-2 mt-8 animate-fade-in-up" style="animation-delay: 0.4s">
            <span class="text-xs text-white/40 mr-1 font-medium uppercase tracking-wider">Jump to:</span>
            <button
              v-for="cat in categories.slice(0, 10)"
              :key="cat.id"
              @click="selectCategory(cat.id)"
              class="group/jump inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/15 rounded-full text-sm text-white/60 hover:text-white transition-all duration-200 border border-white/5 hover:border-white/20"
              :title="cat.name"
            >
              <span class="text-base group-hover/jump:scale-125 transition-transform">{{ getCategoryStyle(cat.name).emoji }}</span>
              <span class="text-xs hidden sm:inline">{{ cat.name }}</span>
            </button>
          </div>
        </div>

        <!-- DETAIL BANNER -->
        <div v-else-if="selectedCategory" class="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <button @click="backToOverview" class="inline-flex items-center gap-1.5 text-sm font-medium text-white/50 hover:text-white transition-colors mb-4 group">
              <svg class="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
              <span>All Categories</span>
            </button>
            <div class="flex items-center gap-5">
              <div class="w-16 h-16 rounded-2xl bg-gradient-to-br shadow-xl flex items-center justify-center"
                :class="getCategoryStyle(selectedCategory.name).gradient">
                <span class="text-3xl">{{ getCategoryStyle(selectedCategory.name).emoji }}</span>
              </div>
              <div>
                <div class="flex items-center gap-3">
                  <h1 class="text-3xl md:text-5xl font-bold text-white">{{ selectedCategory.name }}</h1>
                  <span class="inline-flex items-center gap-1 px-2.5 py-0.5 bg-white/10 backdrop-blur-sm text-xs text-white/80 rounded-full border border-white/10">
                    {{ selectedCategory.level === 0 ? '📂 Main' : selectedCategory.level === 1 ? '📁 Type' : '📄 Sub' }}
                  </span>
                </div>
                <p v-if="selectedCategory.description" class="text-white/60 mt-1 max-w-xl">{{ selectedCategory.description }}</p>
                <div v-else class="flex items-center gap-4 mt-1">
                  <span class="text-white/50 text-sm">
                    {{ showingAllProducts ? products.length + ' products across all types' : '' }}
                    {{ !showingAllProducts && selectedCategory.level === 0 ? selectedCategory.children?.length + ' type' + (selectedCategory.children?.length !== 1 ? 's' : '') : '' }}
                    {{ !showingAllProducts && selectedCategory.level && selectedCategory.level > 0 ? products.length + ' product' + (products.length !== 1 ? 's' : '') : '' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="hidden sm:flex items-center gap-3">
            <div class="bg-white/10 backdrop-blur-md rounded-2xl px-7 py-4 border border-white/10 text-center shadow-lg">
              <p class="text-3xl font-bold text-white">{{ selectedCategory.level === 0 && !showingAllProducts ? (selectedCategory.children?.length || 0) : products.length }}</p>
              <p class="text-xs text-white/60 mt-0.5">
                {{ selectedCategory.level === 0 && !showingAllProducts ? 'Type' + (selectedCategory.children?.length !== 1 ? 's' : '') : 'Product' + (products.length !== 1 ? 's' : '') }}
              </p>
            </div>
            <div v-if="selectedCategory.level === 0 && !showingAllProducts" class="bg-white/10 backdrop-blur-md rounded-2xl px-7 py-4 border border-white/10 text-center shadow-lg">
              <p class="text-3xl font-bold text-white">{{ getCategoryTotalProducts(selectedCategory) }}</p>
              <p class="text-xs text-white/60 mt-0.5">Total Products</p>
            </div>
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

    <!-- ===== CONTENT ===== -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <!-- Loading -->
      <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 6" :key="i" class="bg-white rounded-2xl border border-gray-100 p-6">
          <div class="w-14 h-14 bg-gray-100 rounded-2xl animate-pulse mb-4"></div>
          <div class="h-5 bg-gray-100 rounded animate-pulse w-2/3 mb-2"></div>
          <div class="h-4 bg-gray-100 rounded animate-pulse w-1/3"></div>
        </div>
      </div>

      <!-- ===== OVERVIEW ===== -->
      <div v-else-if="!isDetailView" class="space-y-14">
        <div
          v-for="(mainCat, index) in categories"
          :key="mainCat.id"
          class="group cursor-pointer"
          @click="selectCategory(mainCat.id)"
          :class="[pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8']"
          :style="{ transition: `all 0.5s ease-out ${index * 0.1}s` }"
        >
          <div class="flex items-center justify-between mb-5">
            <div class="flex items-center gap-4">
              <div class="relative">
                <div class="w-14 h-14 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300"
                  :class="getCategoryStyle(mainCat.name).gradient">
                  <span class="text-2xl">{{ getCategoryStyle(mainCat.name).emoji }}</span>
                </div>
                <div class="absolute -top-1 -right-1 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
              </div>
              <div>
                <h2 class="text-xl md:text-2xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                  {{ mainCat.name }}
                </h2>
                <div class="flex items-center gap-3 text-sm text-gray-500 mt-0.5">
                  <span class="font-medium">{{ getCategoryTotalProducts(mainCat) }} products</span>
                  <span v-if="mainCat.children?.length" class="inline-flex items-center gap-1">
                    <span class="w-1 h-1 bg-gray-300 rounded-full"></span>
                    <span>{{ mainCat.children.length }} type{{ mainCat.children.length === 1 ? '' : 's' }}</span>
                  </span>
                </div>
              </div>
            </div>
            <div class="hidden sm:flex items-center gap-2 text-sm font-semibold text-indigo-600 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
              Browse Types
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
            </div>
          </div>

          <!-- Sub-categories chips -->
          <div v-if="mainCat.children?.length" class="flex flex-wrap gap-2 mb-4">
            <span
              v-for="sub in mainCat.children.slice(0, 8)"
              :key="sub.id"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:shadow-md hover:scale-105"
              :class="getCategoryStyle(sub.name).badge"
            >
              <span>{{ getCategoryStyle(sub.name).emoji }}</span>
              {{ sub.name }}
            </span>
            <span v-if="mainCat.children.length > 8" class="inline-flex items-center px-3 py-1.5 bg-gray-50 text-gray-500 rounded-xl text-xs font-medium border border-gray-200">
              +{{ mainCat.children.length - 8 }} more
            </span>
          </div>

          <!-- Product preview -->
          <div class="bg-white rounded-2xl border border-gray-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/50 transition-all duration-300 overflow-hidden">
            <div class="p-5">
              <div v-if="previewsLoading[mainCat.id]" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div v-for="i in 4" :key="i" class="aspect-square bg-gray-100 rounded-xl animate-pulse"></div>
              </div>
              <div v-else-if="previewProductsMap[mainCat.id]?.length" class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div
                  v-for="(product, pIdx) in previewProductsMap[mainCat.id]"
                  :key="product.id"
                  class="group/preview relative aspect-square bg-gray-50 rounded-xl overflow-hidden border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all"
                  :style="{ animationDelay: `${pIdx * 0.08}s` }"
                >
                  <router-link :to="`/products/${product.id}`" @click.stop>
                    <img v-if="product.primary_image" :src="'http://localhost:8000/storage/' + product.primary_image.image"
                      class="w-full h-full object-cover group-hover/preview:scale-110 transition-transform duration-500" />
                    <div v-else class="w-full h-full flex items-center justify-center text-gray-200">
                      <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-0 group-hover/preview:opacity-100 transition-opacity duration-300"></div>
                    <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 translate-y-1 group-hover/preview:translate-y-0 transition-transform duration-300">
                      <p class="text-sm font-semibold text-white truncate">{{ product.name }}</p>
                      <p class="text-xs text-white/90 font-medium">${{ parseFloat(product.price).toFixed(2) }}</p>
                    </div>
                  </router-link>
                </div>
              </div>
              <div v-else class="flex flex-col items-center justify-center py-8 text-gray-300">
                <svg class="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4\" /></svg>
                <p class="text-sm">No products yet — be the first!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== DETAIL VIEWS ===== -->

      <!-- ===== MAIN CATEGORY VIEW (level 0) — rich sub-category cards ===== -->
      <div v-else-if="selectedCategory && selectedCategory.level === 0 && !showingAllProducts" class="space-y-10">
        <!-- Section header -->
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl md:text-2xl font-bold text-gray-900">Browse by Type</h2>
            <p class="text-sm text-gray-500 mt-1">Choose a type below to find exactly what you're looking for</p>
          </div>
          <button
            @click="loadAllProducts(selectedCategory!.id)"
            class="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 hover:shadow-lg hover:shadow-indigo-300 text-sm"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Show All ({{ getCategoryTotalProducts(selectedCategory) }})
          </button>
        </div>

        <!-- Sub-categories grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(sub, idx) in selectedCategory.children"
            :key="sub.id"
            @click="goToCategory(sub.id)"
            class="group/sub relative cursor-pointer overflow-hidden rounded-2xl transition-all duration-500"
            :class="[pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8']"
            :style="{ transition: `all 0.5s ease-out ${idx * 0.08}s` }"
          >
            <!-- Gradient background card with pattern -->
            <div class="relative bg-white border border-gray-100 rounded-2xl p-6 hover:border-transparent hover:-translate-y-1.5 transition-all duration-400 group-hover/sub:shadow-xl"
              :style="{
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
              }"
            >
              <!-- Hover gradient layer -->
              <div class="absolute inset-0 rounded-2xl opacity-0 group-hover/sub:opacity-100 transition-opacity duration-500"
                :class="'bg-gradient-to-br ' + getCategoryStyle(sub.name).gradient"
                style="--tw-bg-opacity: 0.04;">
              </div>

              <!-- Dot grid pattern (visible on hover) -->
              <div class="absolute inset-0 rounded-2xl opacity-0 group-hover/sub:opacity-[0.03] transition-opacity duration-500"
                style="background-image: radial-gradient(circle, #6366f1 1px, transparent 1px); background-size: 20px 20px;">
              </div>

              <!-- Top gradient accent bar -->
              <div class="absolute inset-x-0 top-0 h-1.5 rounded-t-2xl bg-gradient-to-r opacity-0 group-hover/sub:opacity-100 transition-all duration-500 group-hover/sub:h-2"
                :class="getCategoryStyle(sub.name).gradient">
              </div>

              <div class="relative z-10">
                <!-- Emoji badge area -->
                <div class="flex items-start justify-between mb-4">
                  <div class="relative">
                    <div class="w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center shadow-lg group-hover/sub:scale-110 group-hover/sub:rotate-6 transition-all duration-400"
                      :class="getCategoryStyle(sub.name).gradient">
                      <span class="text-3xl">{{ getCategoryStyle(sub.name).emoji }}</span>
                    </div>
                    <!-- Glow ring -->
                    <div class="absolute -inset-1 rounded-2xl opacity-0 group-hover/sub:opacity-30 transition-opacity duration-500 blur-sm"
                      :class="getCategoryStyle(sub.name).gradient">
                    </div>
                  </div>

                  <!-- Arrow badge -->
                  <div class="w-9 h-9 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center group-hover/sub:bg-white group-hover/sub:border-indigo-200 group-hover/sub:shadow-md group-hover/sub:-translate-y-0.5 transition-all duration-300">
                    <svg class="w-4 h-4 text-gray-400 group-hover/sub:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
                  </div>
                </div>

                <!-- Category name and description -->
                <h3 class="text-xl font-bold text-gray-900 group-hover/sub:text-indigo-600 transition-colors duration-300">
                  {{ sub.name }}
                </h3>
                <p class="text-sm text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
                  {{ sub.description || 'Explore our ' + sub.name + ' collection — quality products hand-picked for you' }}
                </p>

                <!-- Stats row -->
                <div class="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-gray-50">
                  <span class="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-300 group-hover/sub:scale-105 group-hover/sub:shadow-sm"
                    :class="getCategoryStyle(sub.name).badge">
                    <span class="text-sm">{{ getCategoryStyle(sub.name).emoji }}</span>
                    {{ getSubTotalProducts(sub) }} product{{ getSubTotalProducts(sub) !== 1 ? 's' : '' }}
                  </span>
                  <span v-if="sub.children?.length" class="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                    {{ sub.children.length }} sub-type{{ sub.children.length !== 1 ? 's' : '' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Show All Products (mobile) -->
        <div class="text-center sm:hidden pt-2">
          <button
            @click="loadAllProducts(selectedCategory!.id)"
            class="inline-flex items-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-2xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg shadow-indigo-200 hover:shadow-xl hover:shadow-indigo-300 active:scale-95"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Show All {{ selectedCategory.name }} ({{ getCategoryTotalProducts(selectedCategory) }})
          </button>
        </div>
      </div>

      <!-- ===== SUB-CATEGORY VIEW (level 1+) — polished product grid ===== -->
      <div v-else-if="selectedCategory && (selectedCategory.level && selectedCategory.level > 0 || showingAllProducts)">
        <!-- Navigation breadcrumb -->
        <div class="flex flex-wrap items-center gap-2.5 mb-8">
          <button @click="backToOverview" class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:text-indigo-600 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all shadow-sm hover:shadow-md">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
            <span class="hidden sm:inline">All Categories</span>
          </button>
          <svg class="w-4 h-4 text-gray-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
          <div class="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl">
            <span class="text-lg">{{ getCategoryStyle(selectedCategory.name).emoji }}</span>
            <span class="font-semibold text-gray-800">{{ selectedCategory.name }}</span>
          </div>
          <span v-if="!showingAllProducts" class="text-xs text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
            {{ products.length }} product{{ products.length !== 1 ? 's' : '' }}
          </span>
          <span v-if="showingAllProducts" class="text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
            🗂️ All Types
          </span>
        </div>

        <!-- Child sub-categories as colorful filter chips -->
        <div v-if="selectedCategory.children?.length" class="mb-8">
          <div class="flex items-center gap-2 mb-3">
            <span class="text-xs font-semibold text-gray-500 uppercase tracking-wider">Browse sub-types</span>
            <span class="flex-1 h-px bg-gradient-to-r from-gray-100 to-transparent"></span>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button
              @click="goToCategory(child.id)"
              v-for="child in selectedCategory.children"
              :key="child.id"
              class="group/chip inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 hover:shadow-md hover:scale-[1.02] active:scale-95"
              :class="getCategoryStyle(child.name).badge + ' hover:brightness-95'"
            >
              <span class="text-base group/chip-hover:scale-110 transition-transform">{{ getCategoryStyle(child.name).emoji }}</span>
              {{ child.name }}
              <span class="ml-0.5 text-xs opacity-60 font-medium">({{ child.products_count || 0 }})</span>
            </button>
          </div>
        </div>

        <!-- Products Loading skeletons -->
        <div v-if="productsLoading" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div v-for="i in 8" :key="i" class="bg-white rounded-2xl overflow-hidden border border-gray-100">
            <div class="h-52 bg-gradient-to-br from-gray-50 to-gray-100 animate-pulse"></div>
            <div class="p-5 space-y-3">
              <div class="h-4 bg-gray-100 rounded-lg animate-pulse w-3/4"></div>
              <div class="h-3 bg-gray-50 rounded animate-pulse w-1/2"></div>
              <div class="h-5 bg-gray-100 rounded-lg animate-pulse w-1/4"></div>
            </div>
          </div>
        </div>

        <!-- Products Grid -->
        <div v-else-if="products.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div
            v-for="(product, pIdx) in products"
            :key="product.id"
            class="group/prod bg-white rounded-2xl overflow-hidden border border-gray-100 transition-all duration-500 hover:shadow-xl hover:-translate-y-1.5"
            :class="[pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6']"
            :style="{ transition: `all 0.5s ease-out ${pIdx * 0.05}s` }"
          >
            <router-link :to="`/products/${product.id}`">
              <div class="relative h-52 bg-gray-50 overflow-hidden">
                <img v-if="product.primary_image" :src="'http://localhost:8000/storage/' + product.primary_image.image"
                  class="w-full h-full object-cover group-hover/prod:scale-110 transition-transform duration-700 ease-out" />
                <div v-else class="w-full h-full flex items-center justify-center">
                  <svg class="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <!-- Gradient overlay on hover -->
                <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent opacity-0 group-hover/prod:opacity-100 transition-opacity duration-500"></div>

                <!-- Category badge -->
                <div class="absolute top-3 left-3 z-10">
                  <span v-if="product.category" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 rounded-xl shadow-sm border border-white/50 group-hover/prod:bg-white transition-all">
                    <span>{{ getCategoryStyle(product.category.name).emoji }}</span>
                    {{ product.category.name }}
                  </span>
                </div>
                <!-- Stock badge -->
                <div class="absolute top-3 right-3 z-10">
                  <span v-if="product.stock > 0" class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50/90 backdrop-blur-sm text-xs font-semibold text-green-700 rounded-xl shadow-sm border border-green-100/50">
                    <span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    In Stock
                  </span>
                  <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50/90 backdrop-blur-sm text-xs font-semibold text-red-600 rounded-xl shadow-sm border border-red-100/50">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    Out of Stock
                  </span>
                </div>

                <!-- Quick View overlay -->
                <div class="absolute inset-x-0 bottom-0 flex items-center justify-center pb-5 opacity-0 group-hover/prod:opacity-100 translate-y-2 group-hover/prod:translate-y-0 transition-all duration-400 z-10">
                  <span class="px-6 py-2.5 bg-white/95 backdrop-blur-md text-sm font-semibold text-indigo-600 rounded-xl shadow-lg hover:bg-white hover:shadow-xl transition-all cursor-pointer">
                    Quick View
                  </span>
                </div>
              </div>
              <div class="p-5">
                <h3 class="font-semibold text-gray-900 group-hover/prod:text-indigo-600 transition-colors duration-300 line-clamp-1">{{ product.name }}</h3>
                <div v-if="product.reviews_count" class="flex items-center gap-1.5 mt-1.5">
                  <div class="flex items-center">
                    <svg v-for="i in 5" :key="i" class="w-3.5 h-3.5" :class="i <= Math.round(product.reviews_avg_rating || 0) ? 'text-amber-400' : 'text-gray-200'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  </div>
                  <span class="text-xs text-gray-400 font-medium">({{ product.reviews_count }})</span>
                </div>
                <div class="flex items-center justify-between mt-3">
                  <p class="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">${{ parseFloat(product.price).toFixed(2) }}</p>
                  <span v-if="product.stock > 5" class="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">In Stock</span>
                  <span v-else-if="product.stock > 0" class="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                    <span class="animate-pulse mr-0.5">⚡</span>Only {{ product.stock }} left
                  </span>
                </div>
              </div>
            </router-link>
          </div>
        </div>

        <!-- Empty state -->
        <div v-else class="text-center py-24 bg-gradient-to-br from-white to-gray-50/50 rounded-3xl border border-gray-100 shadow-sm">
          <div class="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mb-5">
            <span class="text-4xl">{{ getCategoryStyle(selectedCategory?.name || '').emoji }}</span>
          </div>
          <h3 class="text-xl font-bold text-gray-900 mb-2">Nothing here yet</h3>
          <p class="text-gray-500 text-sm max-w-sm mx-auto mb-8 leading-relaxed">
            We don't have any products in <strong class="text-gray-700">{{ selectedCategory?.name }}</strong> yet — but check back soon!
          </p>
          <div class="flex items-center justify-center">
            <button @click="backToOverview" class="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md shadow-indigo-200 hover:shadow-lg active:scale-95">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
              Browse All Categories
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
