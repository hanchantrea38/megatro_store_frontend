<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const cart = useCartStore()
const auth = useAuthStore()
const pageLoaded = ref(false)
const promoCode = ref('')
const promoApplied = ref(false)
const promoError = ref('')

const subtotal = computed(() => cart.total)
const shipping = computed(() => (subtotal.value >= 50 ? 0 : 9.99))
const total = computed(() => subtotal.value + shipping.value)

onMounted(() => {
  if (auth.isLoggedIn && cart.items.length === 0) cart.fetchCart()
  setTimeout(() => { pageLoaded.value = true }, 100)
})

async function updateQuantity(productId: number, quantity: number) {
  if (quantity < 1) return
  await cart.updateItem(productId, quantity)
}

async function checkout() {
  const order = await cart.checkout()
  router.push(`/orders/${order.id}`)
}

function applyPromo() {
  if (!promoCode.value.trim()) {
    promoError.value = 'Please enter a promo code'
    return
  }
  // Simulate promo validation
  promoError.value = ''
  promoApplied.value = true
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
        <div class="flex items-center justify-between">
          <div>
            <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/80 mb-5 border border-white/10">
              <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
              {{ cart.count > 0 ? 'Ready to checkout' : 'Your cart is waiting' }}
            </div>
            <h1 class="text-4xl md:text-6xl font-bold text-white leading-tight">
              Shopping <span class="bg-gradient-to-r from-yellow-200 via-amber-300 to-orange-300 bg-clip-text text-transparent">Cart</span>
            </h1>
            <p v-if="cart.count > 0" class="text-white/60 mt-3">{{ cart.count }} item{{ cart.count !== 1 ? 's' : '' }} in your cart</p>
            <p v-else class="text-white/60 mt-3">Add some products to get started</p>
          </div>
          <router-link to="/products" class="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/20 transition-all">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
            Continue Shopping
          </router-link>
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
      <!-- Loading -->
      <div v-if="cart.loading" class="flex items-center justify-center py-20">
        <div class="flex flex-col items-center gap-4">
          <div class="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p class="text-sm text-gray-500">Loading your cart...</p>
        </div>
      </div>

      <!-- Empty Cart -->
      <div v-else-if="cart.items.length === 0" class="text-center py-20 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div class="relative inline-block mb-6">
          <div class="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto">
            <svg class="w-12 h-12 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
          </div>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-1">Your cart is empty</h3>
        <p class="text-gray-500 text-sm mb-6 max-w-md mx-auto">Looks like you haven't added anything yet. Browse our collection and find something you love!</p>
        <router-link to="/products" class="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          Start Shopping
        </router-link>
      </div>

      <!-- Cart Items -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Items List -->
        <div class="lg:col-span-2 space-y-4">
          <div
            v-for="(item, index) in cart.items"
            :key="item.id"
            class="bg-white rounded-xl border border-gray-100 p-4 hover:border-indigo-200 hover:shadow-lg transition-all duration-300"
            :class="[pageLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4']"
            :style="{ transition: `all 0.4s ease-out ${index * 0.08}s` }"
          >
            <div class="flex items-center gap-4">
              <!-- Product image -->
              <router-link :to="`/products/${item.product.id}`" class="shrink-0">
                <div class="w-20 h-20 sm:w-24 sm:h-24 bg-gray-100 rounded-xl overflow-hidden relative group/img">
                  <img v-if="item.product.primary_image" :src="'http://localhost:8000/storage/' + item.product.primary_image.image"
                    class="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500" />
                  <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                    <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  </div>
                  <!-- Stock indicator -->
                  <div v-if="item.product.stock <= 5 && item.product.stock > 0" class="absolute top-1 left-1">
                    <span class="px-1.5 py-0.5 bg-amber-50/90 text-[9px] font-bold text-amber-600 rounded-full">Low stock</span>
                  </div>
                </div>
              </router-link>

              <!-- Product details -->
              <div class="flex-1 min-w-0">
                <router-link :to="`/products/${item.product.id}`" class="font-semibold text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1 text-sm sm:text-base">
                  {{ item.product.name }}
                </router-link>
                <p class="text-indigo-600 font-bold mt-0.5 text-base">${{ parseFloat(item.product.price).toFixed(2) }}</p>
              </div>

              <!-- Quantity + Total + Remove -->
              <div class="flex flex-col items-end gap-2 shrink-0">
                <!-- Quantity controls -->
                <div class="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                  <button @click="updateQuantity(item.product_id, item.quantity - 1)" :disabled="item.quantity <= 1"
                    class="px-2 sm:px-3 py-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" /></svg>
                  </button>
                  <span class="px-3 sm:px-4 py-1.5 font-semibold text-sm border-x-2 border-gray-200 min-w-[40px] text-center">{{ item.quantity }}</span>
                  <button @click="updateQuantity(item.product_id, item.quantity + 1)"
                    class="px-2 sm:px-3 py-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" /></svg>
                  </button>
                </div>

                <!-- Line total -->
                <p class="font-bold text-gray-900 text-sm">${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}</p>

                <!-- Remove -->
                <button @click="cart.removeItem(item.product_id)" class="text-xs text-gray-400 hover:text-red-500 transition-colors flex items-center gap-0.5">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  Remove
                </button>
              </div>
            </div>
          </div>

          <!-- Continue shopping (mobile) -->
          <div class="text-center lg:hidden pt-2">
            <router-link to="/products" class="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg>
              Continue Shopping
            </router-link>
          </div>
        </div>

        <!-- Order Summary Sidebar -->
        <div class="lg:col-span-1">
          <div
            class="bg-white rounded-xl border border-gray-100 p-6 shadow-sm sticky top-24 hover:shadow-md transition-shadow"
            :class="[pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4']"
            :style="{ transition: 'all 0.5s ease-out 0.2s' }"
          >
            <h2 class="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
              <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Order Summary
            </h2>

            <!-- Items breakdown -->
            <div class="space-y-2.5 mb-4">
              <div v-for="item in cart.items" :key="item.id" class="flex justify-between text-sm">
                <span class="text-gray-600 truncate max-w-[200px]">{{ item.product.name }} <span class="text-gray-400">x{{ item.quantity }}</span></span>
                <span class="font-medium text-gray-900">${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}</span>
              </div>
            </div>

            <!-- Promo code -->
            <div class="border-t border-gray-100 pt-4 mb-4">
              <div v-if="!promoApplied" class="flex gap-2">
                <input v-model="promoCode" @keyup.enter="applyPromo" type="text" placeholder="Promo code"
                  class="flex-1 px-3 py-2 border-2 border-gray-200 rounded-xl bg-gray-50 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all" />
                <button @click="applyPromo" class="px-4 py-2 bg-indigo-100 text-indigo-700 text-sm font-semibold rounded-xl hover:bg-indigo-200 transition-colors">
                  Apply
                </button>
              </div>
              <div v-else class="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-2 rounded-xl">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Promo applied! 🎉
              </div>
              <p v-if="promoError" class="text-xs text-red-500 mt-1">{{ promoError }}</p>
            </div>

            <!-- Totals -->
            <div class="border-t border-gray-100 pt-4 space-y-3">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Subtotal</span>
                <span class="text-gray-900 font-medium">${{ subtotal.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <div class="flex items-center gap-1">
                  <span class="text-gray-500">Shipping</span>
                  <div class="group relative">
                    <svg class="w-3.5 h-3.5 text-gray-400 cursor-help" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap">
                      Free shipping on orders over $50
                    </div>
                  </div>
                </div>
                <span v-if="shipping === 0" class="text-green-600 font-medium text-xs bg-green-50 px-2 py-0.5 rounded-full">Free</span>
                <span v-else class="text-gray-900 font-medium">${{ shipping.toFixed(2) }}</span>
              </div>
              <div v-if="subtotal < 50 && subtotal > 0" class="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-700">
                <span class="font-semibold">${{ (50 - subtotal).toFixed(2) }}</span> away from free shipping!
              </div>
              <div class="flex justify-between text-lg font-bold pt-3 border-t border-gray-100">
                <span>Total</span>
                <span class="text-indigo-600">${{ total.toFixed(2) }}</span>
              </div>
            </div>

            <!-- Checkout button -->
            <button @click="checkout" class="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all text-base shadow-md shadow-green-200 hover:shadow-lg mt-6">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
              Proceed to Checkout
            </button>

            <!-- Trust badges -->
            <div class="mt-6 pt-4 border-t border-gray-100">
              <div class="grid grid-cols-3 gap-3">
                <div class="text-center">
                  <div class="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  </div>
                  <p class="text-[10px] text-gray-500 font-medium">Secure checkout</p>
                </div>
                <div class="text-center">
                  <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                  </div>
                  <p class="text-[10px] text-gray-500 font-medium">SSL protected</p>
                </div>
                <div class="text-center">
                  <div class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-1">
                    <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  </div>
                  <p class="text-[10px] text-gray-500 font-medium">30-day returns</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
