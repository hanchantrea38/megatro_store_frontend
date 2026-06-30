<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api'
import type { Product, Category } from '@/types'

interface CategoryWithCount extends Category {
  products_count: number
}

const products = ref<Product[]>([])
const categories = ref<CategoryWithCount[]>([])

onMounted(async () => {
  const [{ data: prodData }, { data: catData }] = await Promise.all([
    api.get('/products', { params: { per_page: 8 } }),
    api.get('/categories'),
  ])
  products.value = prodData.data
  categories.value = catData
})
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO SECTION ===== -->
    <section class="relative min-h-[90vh] flex items-center overflow-hidden">
      <!-- Animated gradient background -->
      <div class="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
        <div class="absolute inset-0 opacity-30">
          <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
          <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1s"></div>
          <div class="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 2s"></div>
        </div>
        <!-- Grid pattern overlay -->
        <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 40px 40px;"></div>
      </div>

      <!-- Floating particles -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div v-for="i in 6" :key="i"
          class="absolute w-2 h-2 bg-white/20 rounded-full"
          :style="{
            left: `${10 + (i * 15) % 80}%`,
            top: `${20 + (i * 12) % 60}%`,
            animation: `float ${4 + i % 3}s ease-in-out infinite`,
            animationDelay: `${i * 0.5}s`,
            width: `${4 + i % 4}px`,
            height: `${4 + i % 4}px`,
          }">
        </div>
      </div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 w-full">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <!-- Left content -->
          <div class="text-center lg:text-left">
            <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-sm text-white/90 mb-6 border border-white/10 shadow-lg animate-fade-in-up">
              <span class="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              <span>🔥 New arrivals every week</span>
            </div>

            <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight">
              Discover Your
              <span class="bg-gradient-to-r from-yellow-200 via-amber-300 to-orange-300 bg-clip-text text-transparent">Perfect Style</span>
            </h1>

            <p class="text-lg md:text-xl text-white/70 mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Shop the latest trends with unbeatable prices. Premium quality products curated just for you — from fashion to electronics.
            </p>

            <div class="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
              <router-link to="/products"
                class="group relative px-8 py-4 bg-white text-indigo-900 rounded-xl font-semibold text-lg shadow-2xl hover:shadow-indigo-500/25 transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                <span class="relative z-10 flex items-center gap-2">
                  Start Shopping
                  <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                </span>
                <div class="absolute inset-0 bg-gradient-to-r from-indigo-50 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </router-link>

              <router-link to="/products"
                class="group px-8 py-4 border-2 border-white/20 text-white rounded-xl font-semibold text-lg hover:bg-white/10 hover:border-white/40 transition-all duration-300 backdrop-blur-sm">
                <span class="flex items-center gap-2">
                  Browse All
                  <svg class="w-5 h-5 group-hover:rotate-45 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" /></svg>
                </span>
              </router-link>
            </div>

            <!-- Trust badges -->
            <div class="flex flex-wrap items-center justify-center lg:justify-start gap-6 mt-12 pt-8 border-t border-white/10">
              <div class="flex items-center gap-2 text-white/60 text-sm">
                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" /></svg>
                Secure checkout
              </div>
              <div class="flex items-center gap-2 text-white/60 text-sm">
                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>
                Free shipping
              </div>
              <div class="flex items-center gap-2 text-white/60 text-sm">
                <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" /></svg>
                30-day returns
              </div>
            </div>
          </div>

          <!-- Right decorative -->
          <div class="hidden lg:flex items-center justify-center">
            <div class="relative w-80 h-80">
              <div class="absolute inset-0 bg-gradient-to-br from-indigo-400/20 to-purple-400/20 rounded-full animate-pulse"></div>
              <div class="absolute inset-4 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full backdrop-blur-3xl border border-white/10 flex items-center justify-center">
                <div class="text-center">
                  <div class="text-7xl mb-4">🛍️</div>
                  <p class="text-white/60 text-sm">Premium Collection</p>
                </div>
              </div>
              <!-- Floating badges -->
              <div class="absolute -top-4 -right-4 bg-white/10 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 shadow-lg">
                <p class="text-white font-bold text-lg">500+</p>
                <p class="text-white/60 text-xs">Products</p>
              </div>
              <div class="absolute -bottom-4 -left-4 bg-white/10 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 shadow-lg">
                <p class="text-white font-bold text-lg">10K+</p>
                <p class="text-white/60 text-xs">Happy Customers</p>
              </div>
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

    <!-- ===== FEATURES STRIP ===== -->
    <section class="relative bg-white border-b border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div class="flex items-center gap-3 group">
            <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-green-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">Free Shipping</p>
              <p class="text-xs text-gray-500">On orders over $50</p>
            </div>
          </div>
          <div class="flex items-center gap-3 group">
            <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">Secure Payment</p>
              <p class="text-xs text-gray-500">100% secure checkout</p>
            </div>
          </div>
          <div class="flex items-center gap-3 group">
            <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-purple-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">Easy Returns</p>
              <p class="text-xs text-gray-500">30-day return policy</p>
            </div>
          </div>
          <div class="flex items-center gap-3 group">
            <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-amber-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            </div>
            <div>
              <p class="text-sm font-semibold text-gray-900">24/7 Support</p>
              <p class="text-xs text-gray-500">Dedicated support team</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== SHOP BY CATEGORY SECTION ===== -->
    <section class="bg-gradient-to-b from-gray-50 to-white py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Categories</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">Shop by Category</h2>
          <p class="text-gray-500 mt-3 max-w-2xl mx-auto">Browse our curated collections and find exactly what you're looking for</p>
        </div>

        <!-- Category grid -->
        <div v-if="categories.length === 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div v-for="i in 4" :key="i" class="bg-white rounded-2xl p-8 border border-gray-100">
            <div class="w-16 h-16 bg-gray-100 rounded-2xl animate-pulse mb-4"></div>
            <div class="h-5 bg-gray-100 rounded animate-pulse w-3/4 mb-2"></div>
            <div class="h-4 bg-gray-100 rounded animate-pulse w-1/2"></div>
          </div>
        </div>

        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <router-link
            v-for="(category, index) in categories"
            :key="category.id"
            :to="`/products?category_id=${category.id}`"
            class="group relative bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 hover:border-indigo-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            :style="{ animationDelay: `${index * 0.1}s` }"
          >
            <!-- Hover gradient -->
            <div class="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

            <div class="relative z-10">
              <!-- Icon circle -->
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:from-indigo-500 group-hover:to-indigo-600 transition-all duration-300">
                <svg class="w-7 h-7 text-indigo-600 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
              </div>

              <!-- Category name -->
              <h3 class="text-lg font-bold text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors">{{ category.name }}</h3>

              <!-- Product count -->
              <p class="text-sm text-gray-500 flex items-center gap-1">
                <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                {{ category.products_count || 0 }} product{{ category.products_count !== 1 ? 's' : '' }}
              </p>

              <!-- Arrow -->
              <div class="absolute top-6 right-6 w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-indigo-100 group-hover:translate-x-1 transition-all duration-300">
                <svg class="w-4 h-4 text-gray-400 group-hover:text-indigo-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ===== FEATURED PRODUCTS ===== -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
        <div>
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-2 bg-indigo-50 px-4 py-1.5 rounded-full">Featured Collection</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">Trending Products</h2>
          <p class="text-gray-500 mt-2 max-w-xl">Hand-picked favorites from our latest collection — updated weekly</p>
        </div>
        <router-link to="/products" class="group inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors bg-indigo-50 px-5 py-2.5 rounded-full hover:bg-indigo-100">
          View All Products
          <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
        </router-link>
      </div>

      <!-- Loading skeleton -->
      <div v-if="products.length === 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="i in 4" :key="i" class="bg-white rounded-2xl overflow-hidden border border-gray-100">
          <div class="h-56 bg-gray-100 animate-pulse"></div>
          <div class="p-5 space-y-3">
            <div class="h-4 bg-gray-100 rounded animate-pulse w-3/4"></div>
            <div class="h-3 bg-gray-100 rounded animate-pulse w-1/2"></div>
            <div class="h-5 bg-gray-100 rounded animate-pulse w-1/4"></div>
          </div>
        </div>
      </div>

      <!-- Products grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div v-for="(product, index) in products" :key="product.id"
          class="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-indigo-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          :style="{ animationDelay: `${index * 0.1}s` }">
          <router-link :to="`/products/${product.id}`">
            <div class="relative h-56 bg-gray-100 overflow-hidden">
              <img v-if="product.primary_image" :src="'http://localhost:8000/storage/' + product.primary_image.image"
                class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
              <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </div>

              <!-- Category badge -->
              <div v-if="product.category" class="absolute top-3 left-3">
                <span class="px-3 py-1 bg-white/90 backdrop-blur-md text-xs font-semibold text-gray-700 rounded-full shadow-sm border border-white/50">
                  {{ product.category.name }}
                </span>
              </div>

              <!-- Stock badge -->
              <div class="absolute top-3 right-3">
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

              <!-- Quick view button -->
              <div class="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 -translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <span class="block w-full text-center py-2.5 bg-white/95 backdrop-blur-sm text-sm font-semibold text-indigo-600 rounded-xl hover:bg-white transition-colors shadow-lg">
                  Quick View
                </span>
              </div>
            </div>

            <div class="p-5">
              <h3 class="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1 text-base">{{ product.name }}</h3>

              <!-- Dynamic rating from reviews -->
              <div v-if="product.reviews_count && product.reviews_count > 0" class="flex items-center gap-1 mt-1.5">
                <svg v-for="i in 5" :key="i" class="w-3.5 h-3.5" :class="i <= Math.round(product.reviews_avg_rating || 0) ? 'text-amber-400' : 'text-gray-200'" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                <span class="text-xs text-gray-400 ml-1">({{ product.reviews_count }})</span>
              </div>

              <div class="flex items-center justify-between mt-3">
                <p class="text-xl font-bold text-indigo-600">${{ parseFloat(product.price).toFixed(2) }}</p>
                <span v-if="product.stock > 5" class="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full">In Stock</span>
                <span v-else-if="product.stock > 0 && product.stock <= 5" class="text-xs text-amber-600 font-medium bg-amber-50 px-2 py-0.5 rounded-full">Low Stock</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ===== TESTIMONIALS SECTION ===== -->
    <section class="bg-gradient-to-b from-white to-gray-50 py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-12">
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Testimonials</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">What Our Customers Say</h2>
          <p class="text-gray-500 mt-3 max-w-2xl mx-auto">Join thousands of satisfied shoppers who trust MegaTro Store</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Testimonial 1 -->
          <div class="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div class="flex items-center gap-1 mb-4">
              <svg v-for="i in 5" :key="i" class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed mb-6">"Absolutely love the quality! The products exceeded my expectations and shipping was incredibly fast. Will definitely be ordering again."</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold">S</div>
              <div>
                <p class="text-sm font-semibold text-gray-900">Sarah M.</p>
                <p class="text-xs text-gray-500">Verified Buyer</p>
              </div>
            </div>
          </div>

          <!-- Testimonial 2 -->
          <div class="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div class="flex items-center gap-1 mb-4">
              <svg v-for="i in 5" :key="i" class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed mb-6">"Great shopping experience! The customer service team was incredibly helpful when I had a question about sizing. Highly recommend!"</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white text-sm font-bold">J</div>
              <div>
                <p class="text-sm font-semibold text-gray-900">James K.</p>
                <p class="text-xs text-gray-500">Verified Buyer</p>
              </div>
            </div>
          </div>

          <!-- Testimonial 3 -->
          <div class="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div class="flex items-center gap-1 mb-4">
              <svg v-for="i in 5" :key="i" class="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            </div>
            <p class="text-gray-600 text-sm leading-relaxed mb-6">"The variety of products is amazing! I found everything I needed in one place. The quality is consistently excellent across all categories."</p>
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white text-sm font-bold">E</div>
              <div>
                <p class="text-sm font-semibold text-gray-900">Emily R.</p>
                <p class="text-xs text-gray-500">Verified Buyer</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== CTA BANNER ===== -->
    <section class="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 py-20">
      <!-- Decorative elements -->
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-purple-400/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl"></div>
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 30px 30px;"></div>

      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/80 mb-6 border border-white/10">
          <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
          Join 10,000+ happy customers
        </div>
        <h2 class="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">Ready to Start Shopping?</h2>
        <p class="text-indigo-200 text-lg mb-10 max-w-2xl mx-auto">Join thousands of happy customers and discover amazing deals on premium products</p>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <router-link to="/register" class="group relative px-8 py-4 bg-white text-indigo-700 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 overflow-hidden">
            <span class="relative z-10 flex items-center gap-2">
              Create Free Account
              <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </span>
            <div class="absolute inset-0 bg-gradient-to-r from-indigo-50 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </router-link>
          <router-link to="/products" class="group px-8 py-4 border-2 border-white/30 text-white rounded-xl font-semibold text-lg hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm">
            <span class="flex items-center gap-2">
              Browse Products
              <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </span>
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
@keyframes float {
  0%, 100% { transform: translateY(0) translateX(0); }
  25% { transform: translateY(-10px) translateX(5px); }
  50% { transform: translateY(-5px) translateX(-5px); }
  75% { transform: translateY(-15px) translateX(3px); }
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.6s ease-out forwards;
}
</style>
