<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useWishlistStore } from '@/stores/wishlist'
import { useThemeStore } from '@/stores/theme'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api'
import type { Category } from '@/types'

const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const theme = useThemeStore()
const route = useRoute()
const router = useRouter()
const mobileMenuOpen = ref(false)
const scrolled = ref(false)
const categories = ref<Category[]>([])
const categoriesOpen = ref(false)
let closeTimeout: ReturnType<typeof setTimeout> | null = null

const supportsHover = window.matchMedia('(hover: hover)').matches

watch(() => auth.isLoggedIn, async (loggedIn) => {
  if (loggedIn) {
    await cart.fetchCart()
    await wishlist.fetchWishlist()
  }
}, { immediate: true })

onMounted(() => {
  theme.init()
  window.addEventListener('scroll', handleScroll, { passive: true })
  fetchCategories()
  // Close categories dropdown on click outside
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', handleClickOutside)
})

async function fetchCategories() {
  try {
    const { data } = await api.get('/categories')
    categories.value = data
  } catch { }
}

function handleClickOutside(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('.categories-dropdown')) {
    categoriesOpen.value = false
  }
}

function handleScroll() {
  scrolled.value = window.scrollY > 20
}

function isActive(path: string) {
  return route.path === path || route.path.startsWith(path + '/')
}

function handleLogout() {
  auth.logout()
  cart.items = []
  wishlist.items = []
  mobileMenuOpen.value = false
  router.push('/')
}

function handleMouseEnter() {
  if (closeTimeout) {
    clearTimeout(closeTimeout)
    closeTimeout = null
  }
  if (supportsHover) {
    categoriesOpen.value = true
  }
}

function handleMouseLeave() {
  if (supportsHover) {
    closeTimeout = setTimeout(() => {
      categoriesOpen.value = false
    }, 200)
  }
}

function toggleCategories() {
  if (closeTimeout) {
    clearTimeout(closeTimeout)
    closeTimeout = null
  }
  categoriesOpen.value = !categoriesOpen.value
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
    <!-- Navbar -->
    <nav :class="[
      'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
      scrolled
        ? 'bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200/80 dark:border-gray-800/80 shadow-sm'
        : 'bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800'
    ]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16 items-center">
          <!-- Logo -->
          <div class="flex items-center gap-8">              <router-link to="/" class="flex items-center gap-2">
              <div
                class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">S
              </div>
              <span class="text-lg font-bold text-gray-900 dark:text-white">MegaTro Store</span>
            </router-link>
            <div class="hidden md:flex items-center gap-1">
              <router-link to="/" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/') && !isActive('/products') ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">>
                Home
              </router-link>


              <!-- Categories Dropdown — hover to open, click to toggle -->
              <div class="relative categories-dropdown"
                @mouseenter="handleMouseEnter"
                @mouseleave="handleMouseLeave">
                <button @click="toggleCategories"
                  class="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                  :class="isActive('/categories') || (route.path === '/products' && route.query.category_id) ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Categories
                  <svg class="w-3.5 h-3.5 transition-transform duration-200" :class="categoriesOpen ? 'rotate-180' : ''"
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <!-- Dropdown menu -->
                <transition name="dropdown">
                  <div v-if="categoriesOpen"
                    class="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl dark:shadow-2xl border border-gray-100 dark:border-gray-700 py-2 z-50">
                    <router-link to="/categories" @click="categoriesOpen = false"
                      class="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors border-b border-gray-50 dark:border-gray-700 mb-1">>
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" /></svg>
                      All Categories
                    </router-link>
                    <router-link v-for="cat in categories" :key="cat.id" :to="`/categories/${cat.id}`"
                      @click="categoriesOpen = false"
                      class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors"
                      :class="route.params.id == cat.id ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-medium' : ''">
                      <div class="w-2 h-2 rounded-full bg-indigo-400"></div>
                      {{ cat.name }}
                    </router-link>
                  </div>
                </transition>
              </div>


              <router-link to="/products" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="route.path === '/products' && !route.query.category_id ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">
                Products
              </router-link>

              <router-link to="/promotions" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors relative"
                :class="isActive('/promotions') ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">
                <span class="flex items-center gap-1.5">
                  <span>🏷️</span>
                  Promotions
                </span>
              </router-link>

              <router-link to="/about" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/about') ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">
                About
              </router-link>

              <router-link to="/contact" class="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                :class="isActive('/contact') ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800'">
                Contact
              </router-link>



            </div>
          </div>

          <!-- Right side -->
          <div class="flex items-center gap-1 sm:gap-2">
            <!-- Dark mode toggle -->
            <button @click="theme.toggle()"
              class="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-amber-500 dark:hover:text-amber-400 transition-colors"
              :title="theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'">
              <!-- Sun icon (shown in dark mode) -->
              <svg v-if="theme.isDark" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <!-- Moon icon (shown in light mode) -->
              <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </button>

            <template v-if="auth.isLoggedIn">
              <router-link to="/wishlist"
                class="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                title="Wishlist">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                <span v-if="wishlist.items.length > 0"
                  class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {{ wishlist.items.length }}
                </span>
              </router-link>

              <router-link to="/cart"
                class="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors"
                title="Cart">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                <span v-if="cart.count > 0"
                  class="absolute -top-0.5 -right-0.5 w-4 h-4 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {{ cart.count }}
                </span>
              </router-link>

              <button @click="handleLogout"
                class="hidden md:inline-flex p-2 rounded-lg text-gray-400 dark:text-gray-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                title="Sign Out">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>

              <div class="relative group">
                <button
                  class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div
                    class="w-7 h-7 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                    {{ auth.user?.name?.charAt(0)?.toUpperCase() || 'U' }}
                  </div>
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div
                  class="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-2xl border border-gray-200 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                  <div class="py-1">
                    <router-link to="/profile"
                      class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Profile</router-link>
                    <router-link to="/orders"
                      class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Orders</router-link>
                    <hr class="my-1 border-gray-100 dark:border-gray-700" />
                    <button @click="handleLogout"
                      class="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30">Sign
                      Out</button>
                  </div>
                </div>
              </div>
            </template>

            <template v-else>
              <router-link to="/login"
                class="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                Sign In
              </router-link>
              <router-link to="/register"
                class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors">
                Get Started
              </router-link>
            </template>

            <!-- Mobile menu button -->
            <button @click="mobileMenuOpen = !mobileMenuOpen"
              class="md:hidden p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M4 6h16M4 12h16M4 18h16" />
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Mobile menu -->
        <div v-if="mobileMenuOpen" class="md:hidden pb-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 animate-fade-in-up">
          <div class="flex flex-col gap-1 pt-2">
            <router-link to="/" @click="mobileMenuOpen = false" class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path === '/' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              Home
            </router-link>
            <router-link to="/products" @click="mobileMenuOpen = false"
              class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path.startsWith('/products') ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              Products
            </router-link>
            <router-link to="/categories" @click="mobileMenuOpen = false" class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path.startsWith('/categories') ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              Categories
            </router-link>
            <router-link to="/promotions" @click="mobileMenuOpen = false" class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path === '/promotions' ? 'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              <span class="flex items-center gap-1.5">🏷️ Promotions</span>
            </router-link>
            <router-link to="/about" @click="mobileMenuOpen = false" class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path === '/about' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              About
            </router-link>
            <router-link to="/contact" @click="mobileMenuOpen = false"
              class="px-3 py-2.5 rounded-lg text-sm font-medium"
              :class="route.path === '/contact' ? 'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'">
              Contact
            </router-link>
            <template v-if="auth.isLoggedIn">
              <div class="border-t border-gray-100 dark:border-gray-800 my-2"></div>
              <router-link to="/wishlist" @click="mobileMenuOpen = false"
                class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                <svg class="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                Wishlist
                <span v-if="wishlist.items.length > 0"
                  class="ml-auto text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-300 px-2 py-0.5 rounded-full">{{ wishlist.items.length
                  }}</span>
              </router-link>
              <router-link to="/cart" @click="mobileMenuOpen = false"
                class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                <svg class="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                Cart
                <span v-if="cart.count > 0"
                  class="ml-auto text-xs bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 px-2 py-0.5 rounded-full">{{ cart.count }}</span>
              </router-link>
              <router-link to="/orders" @click="mobileMenuOpen = false"
                class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
                <svg class="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Orders
              </router-link>
              <div class="border-t border-gray-100 dark:border-gray-800 my-2"></div>
              <button @click="handleLogout"
                class="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </template>
            <!-- Mobile dark mode toggle -->
            <div class="border-t border-gray-100 dark:border-gray-800 my-2"></div>
            <button @click="theme.toggle(); mobileMenuOpen = false"
              class="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">
              <svg v-if="theme.isDark" class="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <svg v-else class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span>{{ theme.isDark ? 'Light Mode' : 'Dark Mode' }}</span>
            </button>
          </div>
        </div>
      </div>
    </nav>

    <!-- Spacer for fixed navbar -->
    <div class="h-16"></div>

    <!-- Main content -->
    <main>
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="bg-gray-900 border-t border-gray-800 mt-16">
      <!-- Main footer content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          <!-- Brand -->
          <div class="sm:col-span-2 lg:col-span-1">
            <router-link to="/" class="flex items-center gap-2 mb-4">
              <div
                class="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">S
              </div>
              <span class="text-lg font-bold text-white">MegaTro Store</span>
            </router-link>
            <p class="text-gray-400 text-sm leading-relaxed mb-4">
              Your premium destination for the latest trends and high-quality products. Shop with confidence and
              discover
              your perfect style.
            </p>
            <!-- Social links -->
            <div class="flex items-center gap-3">
              <a href="#"
                class="w-9 h-9 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                aria-label="Facebook">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
              <a href="#"
                class="w-9 h-9 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                aria-label="Twitter/X">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a href="#"
                class="w-9 h-9 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                aria-label="Instagram">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                  <path stroke-linecap="round" stroke-linejoin="round"
                    d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                </svg>
              </a>
              <a href="#"
                class="w-9 h-9 bg-gray-800 hover:bg-indigo-600 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200"
                aria-label="GitHub">
                <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path
                    d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>

          <!-- Quick Links -->
          <div>
            <h3 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Links</h3>
            <ul class="space-y-3">
              <li>
                <router-link to="/"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Home</router-link>
              </li>
              <li>
                <router-link to="/products"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">All
                  Products</router-link>
              </li>
              <li>
                <router-link to="/about"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">About
                  Us</router-link>
              </li>
              <li>
                <router-link to="/contact"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Contact Us</router-link>
              </li>
              <li>
                <router-link to="/products"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Best
                  Sellers</router-link>
              </li>
            </ul>
          </div>

          <!-- Customer Service -->
          <div>
            <h3 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Customer Service</h3>
            <ul class="space-y-3">
              <li>
                <router-link to="/contact"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Help
                  Center</router-link>
              </li>
              <li>
                <a href="#" class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Shipping
                  Info</a>
              </li>
              <li>
                <a href="#" class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Returns &
                  Exchanges</a>
              </li>
              <li>
                <a href="#" class="text-sm text-gray-400 hover:text-white transition-colors duration-200">Payment
                  Options</a>
              </li>
              <li>
                <router-link to="/contact"
                  class="text-sm text-gray-400 hover:text-white transition-colors duration-200">FAQ</router-link>
              </li>
            </ul>
          </div>

          <!-- Contact & Newsletter -->
          <div>
            <h3 class="text-sm font-semibold text-white uppercase tracking-wider mb-4">Stay Connected</h3>
            <p class="text-sm text-gray-400 leading-relaxed mb-4">
              Subscribe to get notified about new products and exclusive deals.
            </p>
            <form @submit.prevent class="flex gap-2">
              <input type="email" aria-label="Email address" placeholder="Enter your email"
                class="flex-1 min-w-0 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
              <button type="submit"
                class="shrink-0 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors duration-200">
                Subscribe
              </button>
            </form>
            <div class="mt-6 space-y-3">
              <div class="flex items-center gap-3 text-sm text-gray-400">
                <svg class="w-4 h-4 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>support@megatro.com</span>
              </div>
              <div class="flex items-center gap-3 text-sm text-gray-400">
                <svg class="w-4 h-4 shrink-0 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>+1 (555) 123-4567</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom bar -->
      <div class="border-t border-gray-800">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="flex flex-col md:flex-row justify-between items-center gap-4">
            <p class="text-xs text-gray-500">&copy; {{ new Date().getFullYear() }} MegaTro Store. All rights reserved.</p>
            <div class="flex items-center gap-6">
              <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Privacy Policy</a>
              <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Terms of Service</a>
              <a href="#" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style>
.dropdown-enter-active {
  transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-leave-active {
  transition: opacity 0.15s ease-in, transform 0.15s ease-in;
}

.dropdown-enter-from {
  opacity: 0;
  transform: translateY(-8px) scale(0.96);
}

.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.97);
}
</style>
