<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import api from '@/api'

const router = useRouter()
const cart = useCartStore()
const loading = ref(false)
const error = ref('')
const promoCode = ref('')
const promoError = ref('')
const promoApplied = ref<any>(null)
const applyingPromo = ref(false)
const availablePromos = ref<any[]>([])
const loadingPromos = ref(false)

onMounted(() => {
  cart.fetchCart()
  fetchAvailablePromos()
})

async function fetchAvailablePromos() {
  loadingPromos.value = true
  try {
    const { data } = await api.get('/promotions')
    availablePromos.value = data
  } catch {
    // silently fail
  } finally {
    loadingPromos.value = false
  }
}

async function applyPromo() {
  if (!promoCode.value.trim()) return
  applyingPromo.value = true
  promoError.value = ''
  promoApplied.value = null
  try {
    const { data } = await api.post('/promotions/validate', { code: promoCode.value })
    promoApplied.value = data
  } catch (e: any) {
    promoError.value = e.response?.data?.message || 'Invalid promo code.'
  } finally {
    applyingPromo.value = false
  }
}

function removePromo() {
  promoApplied.value = null
  promoCode.value = ''
  promoError.value = ''
}

const discountAmount = () => {
  if (!promoApplied.value) return 0
  const sub = cart.total
  if (sub < (promoApplied.value.min_order_amount || 0)) return 0
  return promoApplied.value.type === 'percentage'
    ? sub * (promoApplied.value.value / 100)
    : Math.min(promoApplied.value.value, sub)
}

const finalTotal = () => Math.max(0, cart.total - discountAmount())

async function placeOrder() {
  try {
    loading.value = true
    error.value = ''
    const payload: any = {}
    if (promoApplied.value) payload.promo_code = promoApplied.value.code
    const order = await cart.checkout(payload)
    router.push(`/orders/${order.id}`)
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Checkout failed. Please try again.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-[calc(100vh-4rem)] max-w-2xl mx-auto px-4 sm:px-6 py-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">Checkout</h1>
      <p class="text-gray-500 mt-1">Review your order and place it</p>
    </div>

    <!-- Error -->
    <div v-if="error" class="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
      <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ error }}</span>
    </div>

    <!-- Empty Cart -->
    <div v-if="cart.items.length === 0 && !loading" class="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
      </svg>
      <h3 class="text-lg font-semibold text-gray-900 mb-1">Your cart is empty</h3>
      <p class="text-gray-500 mb-6">Add some items before checking out</p>
      <router-link to="/products" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">Browse Products</router-link>
    </div>

    <!-- Checkout -->
    <div v-else class="space-y-6">
      <!-- Order Summary Card -->
      <div class="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
        <div class="flex items-center gap-3 mb-6">
          <div class="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          </div>
          <h2 class="text-lg font-bold text-gray-900">Order Summary</h2>
        </div>

        <div class="divide-y divide-gray-100">
          <div v-for="item in cart.items" :key="item.id" class="flex justify-between py-3">
            <div class="flex items-center gap-3">
              <div class="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                <img v-if="item.product.primary_image" :src="'http://localhost:8000/storage/' + item.product.primary_image.image" class="w-full h-full object-cover" />
              </div>
              <div>
                <p class="text-sm font-medium text-gray-900">{{ item.product.name }}</p>
                <p class="text-xs text-gray-500">Qty: {{ item.quantity }}</p>
              </div>
            </div>
            <span class="font-medium text-gray-900">${{ (parseFloat(item.product.price) * item.quantity).toFixed(2) }}</span>
          </div>
        </div>

        <!-- Available Promotions -->
        <div v-if="availablePromos.length > 0 && !promoApplied" class="mt-6 pt-6 border-t border-gray-100">
          <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Available offers</p>
          <div class="space-y-2">
            <div v-for="promo in availablePromos" :key="promo.id"
              class="flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl px-4 py-3 cursor-pointer hover:from-amber-100 hover:to-orange-100 transition-all"
              @click="promoCode = promo.code; applyPromo()">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                  <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 6L9 17l-5-5" />
                  </svg>
                </div>
                <div>
                  <p class="text-sm font-bold text-amber-800 uppercase">{{ promo.code }}</p>
                  <p class="text-xs text-amber-600">
                    {{ promo.type === 'percentage' ? promo.value + '% off' : '$' + promo.value + ' off' }}
                    <template v-if="promo.min_order_amount > 0"> · min. ${{ promo.min_order_amount }}</template>
                  </p>
                </div>
              </div>
              <span class="text-xs font-semibold text-amber-700 bg-white/60 px-3 py-1 rounded-full">Apply</span>
            </div>
          </div>
        </div>

        <!-- Promo Code -->
        <div class="mt-4">
          <div v-if="!promoApplied" class="flex gap-2">
            <input v-model="promoCode" type="text" placeholder="Or enter a promo code"
              class="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all uppercase"
              @keyup.enter="applyPromo" />
            <button @click="applyPromo" :disabled="applyingPromo || !promoCode.trim()"
              class="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-colors">
              <span v-if="applyingPromo">...</span>
              <span v-else>Apply</span>
            </button>
          </div>
          <div v-else class="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
            <div class="flex items-center gap-2">
              <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span class="text-sm font-semibold text-green-700">Code "<span class="uppercase">{{ promoApplied.code }}</span>" applied!</span>
            </div>
            <button @click="removePromo" class="text-green-600 hover:text-green-800 text-sm font-medium">Remove</button>
          </div>
          <p v-if="promoError" class="mt-2 text-sm text-red-600 font-medium">{{ promoError }}</p>
        </div>

        <!-- Totals -->
        <div class="mt-6 pt-6 border-t border-gray-100 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Subtotal</span>
            <span class="text-gray-900">${{ cart.total.toFixed(2) }}</span>
          </div>
          <div v-if="discountAmount() > 0" class="flex justify-between text-sm">
            <span class="text-green-600">Discount</span>
            <span class="text-green-600 font-medium">-${{ discountAmount().toFixed(2) }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-gray-500">Shipping</span>
            <span class="text-green-600 font-medium">Free</span>
          </div>
          <div class="flex justify-between text-lg font-bold pt-4 border-t border-gray-100">
            <span class="text-gray-900">Total</span>
            <span class="text-indigo-600">${{ finalTotal().toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <!-- Place Order Button -->
      <button @click="placeOrder" :disabled="loading || cart.items.length === 0"
        class="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed transition-colors text-lg">
        <svg v-if="loading" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <span v-if="loading">Processing your order...</span>
        <span v-else>
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          Place Order &mdash; ${{ finalTotal().toFixed(2) }}
        </span>
      </button>
    </div>
  </div>
</template>
