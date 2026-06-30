<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api'

interface Promotion {
  id: number
  code: string
  type: 'percentage' | 'fixed'
  value: number
  min_order_amount: number
  expires_at: string | null
}

const promos = ref<Promotion[]>([])
const loading = ref(true)
const copiedCode = ref<string | null>(null)
const pageLoaded = ref(false)

onMounted(async () => {
  try {
    const { data } = await api.get('/promotions')
    promos.value = data
  } catch {
    // silently fail
  } finally {
    loading.value = false
  }
  setTimeout(() => { pageLoaded.value = true }, 80)
})

async function copyCode(code: string) {
  try {
    await navigator.clipboard.writeText(code)
    copiedCode.value = code
    setTimeout(() => { copiedCode.value = null }, 2500)
  } catch {
    // Clipboard API not available
  }
}

function formatValue(promo: Promotion): string {
  return promo.type === 'percentage'
    ? `${promo.value}%`
    : `$${promo.value}`
}

function daysLeft(expiresAt: string | null): number | null {
  if (!expiresAt) return null
  const diff = new Date(expiresAt).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

function expiryLabel(expiresAt: string | null, days: number | null): string {
  if (days === null) return ''
  if (days <= 0) return 'Expired'
  if (days === 1) return '1 day left'
  if (days <= 7) return `${days} days left`
  return `Ends ${new Date(expiresAt!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO ===== -->
    <section class="relative overflow-hidden">
      <!-- Background with animated gradient -->
      <div class="absolute inset-0 bg-gradient-to-br from-violet-600 via-fuchsia-500 to-pink-500">
        <div class="absolute inset-0 opacity-30">
          <div class="absolute -top-20 -right-20 w-[500px] h-[500px] bg-fuchsia-300 rounded-full blur-[120px] animate-pulse"></div>
          <div class="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-violet-300 rounded-full blur-[120px] animate-pulse" style="animation-delay: 1.2s"></div>
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-300 rounded-full blur-[150px] animate-pulse" style="animation-delay: 2.4s"></div>
        </div>
        <div class="absolute inset-0 opacity-[0.05]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 28px 28px;"></div>
      </div>

      <!-- Floating shapes -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute w-16 h-16 bg-white/10 rounded-2xl -rotate-12" style="left: 8%; top: 20%; animation: floatShape 8s ease-in-out infinite;"></div>
        <div class="absolute w-12 h-12 bg-white/10 rounded-full" style="right: 12%; top: 15%; animation: floatShape 6s ease-in-out infinite 1s;"></div>
        <div class="absolute w-20 h-20 bg-white/10 rounded-3xl rotate-45" style="left: 15%; bottom: 25%; animation: floatShape 7s ease-in-out infinite 0.5s;"></div>
        <div class="absolute w-10 h-10 bg-white/10 rounded-full" style="right: 20%; bottom: 30%; animation: floatShape 9s ease-in-out infinite 2s;"></div>
      </div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div class="text-center max-w-3xl mx-auto">
          <!-- Badge -->
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/15 backdrop-blur-md rounded-full text-sm text-white border border-white/20 mb-6 shadow-lg animate-fade-in-up">
            <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
            Exclusive Offers &amp; Discounts
          </div>

          <!-- Heading -->
          <h1 class="text-5xl sm:text-6xl md:text-7xl font-extrabold text-white leading-[1.1] mb-5 animate-fade-in-up" style="animation-delay: 0.1s">
            Deals &amp;<br />
            <span class="bg-gradient-to-r from-yellow-200 via-amber-100 to-orange-200 bg-clip-text text-transparent">Promotions</span>
          </h1>

          <p class="text-white/80 text-lg md:text-xl max-w-xl mx-auto animate-fade-in-up" style="animation-delay: 0.2s">
            Grab amazing discounts and save big on your favorite products
          </p>

          <!-- Mini stats -->
          <div v-if="!loading && promos.length > 0" class="flex items-center justify-center gap-8 mt-10 animate-fade-in-up" style="animation-delay: 0.3s">
            <div class="text-center">
              <p class="text-3xl font-bold text-white">{{ promos.length }}</p>
              <p class="text-white/60 text-sm mt-0.5">Active Deals</p>
            </div>
            <div class="w-px h-10 bg-white/20"></div>
            <div class="text-center">
              <p class="text-3xl font-bold text-white">
                {{ promos.reduce((max, p) => Math.max(max, p.value), 0) }}{{ promos.some(p => p.type === 'percentage') ? '%' : '$' }}
              </p>
              <p class="text-white/60 text-sm mt-0.5">Biggest Saving</p>
            </div>
            <div class="w-px h-10 bg-white/20 hidden sm:block"></div>
            <div class="text-center hidden sm:block">
              <p class="text-3xl font-bold text-white">🎉</p>
              <p class="text-white/60 text-sm mt-0.5">Limited Time</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Wave divider -->
      <div class="absolute bottom-0 left-0 right-0 leading-none">
        <svg viewBox="0 0 1440 60" fill="none" class="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 60V30C240 7.5 480 0 720 15C960 30 1200 37.5 1440 22.5V60H0Z" fill="#f8fafc" opacity="0.95"/>
        </svg>
      </div>
    </section>

    <!-- ===== CONTENT ===== -->
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Loading Skeleton -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div v-for="i in 3" :key="i" class="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <div class="flex items-center gap-4 mb-5">
            <div class="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-50 rounded-2xl animate-pulse"></div>
            <div class="flex-1 space-y-2">
              <div class="h-5 bg-gray-100 rounded animate-pulse w-2/3"></div>
              <div class="h-4 bg-gray-100 rounded animate-pulse w-1/3"></div>
            </div>
          </div>
          <div class="h-12 bg-gray-100 rounded-xl animate-pulse"></div>
          <div class="h-8 bg-gray-50 rounded-lg animate-pulse mt-3"></div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="promos.length === 0" class="text-center py-20">
        <div class="w-24 h-24 mx-auto mb-5 rounded-3xl bg-gradient-to-br from-violet-100 to-fuchsia-100 flex items-center justify-center shadow-lg shadow-violet-200/30">
          <span class="text-5xl">🏷️</span>
        </div>
        <h3 class="text-2xl font-bold text-gray-900 mb-2">No active promotions</h3>
        <p class="text-gray-500 max-w-md mx-auto leading-relaxed">
          There aren't any active promotions right now — but check back soon for exciting deals!
        </p>
        <router-link to="/products"
          class="inline-flex items-center gap-2 mt-8 px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-semibold rounded-xl hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-md">
          Browse Products
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
        </router-link>
      </div>

      <!-- Promo Cards Grid -->
      <div v-else>
        <!-- Intro -->
        <div class="text-center mb-10">
          <p class="text-gray-500">
            We found <strong class="text-violet-600 font-bold">{{ promos.length }}</strong> active promotion{{ promos.length !== 1 ? 's' : '' }} for you!
            Tap a code to copy and use it at checkout.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="(promo, idx) in promos"
            :key="promo.id"
            class="group bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1.5 hover:border-violet-200"
            :class="pageLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'"
            :style="{ transition: `all 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 0.08}s` }"
          >
            <!-- Top colored accent bar -->
            <div class="h-2 bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500"></div>

            <div class="p-6">
              <!-- Header: Icon + Type -->
              <div class="flex items-start justify-between mb-4">
                <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-200/40 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <span class="text-2xl filter drop-shadow-sm">
                    {{ promo.type === 'percentage' ? '%' : '$' }}
                  </span>
                </div>
                <div class="flex flex-col items-end gap-1.5">
                  <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold"
                    :class="promo.type === 'percentage'
                      ? 'bg-violet-50 text-violet-700 border border-violet-200'
                      : 'bg-fuchsia-50 text-fuchsia-700 border border-fuchsia-200'"
                  >
                    {{ promo.type === 'percentage' ? 'Percentage OFF' : 'Fixed OFF' }}
                  </span>
                  <span v-if="promo.expires_at" class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                    :class="daysLeft(promo.expires_at) !== null && daysLeft(promo.expires_at)! <= 3
                      ? 'bg-red-50 text-red-600 border border-red-200 animate-pulse'
                      : 'bg-emerald-50 text-emerald-600 border border-emerald-200'"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="daysLeft(promo.expires_at)! <= 3 ? 'bg-red-500' : 'bg-emerald-500'"></span>
                    {{ expiryLabel(promo.expires_at, daysLeft(promo.expires_at)) }}
                  </span>
                </div>
              </div>

              <!-- Discount Value -->
              <div class="mb-3">
                <span class="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent tracking-tight">
                  {{ formatValue(promo) }}
                </span>
                <span class="text-lg font-bold text-gray-400 ml-1">{{ promo.type === 'percentage' ? 'OFF' : 'off' }}</span>
              </div>

              <!-- Promo Code Block -->
              <div class="mb-4">
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-xs font-semibold text-gray-400 uppercase tracking-wider">Promo Code</span>
                  <span v-if="copiedCode === promo.code" class="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" /></svg>
                    Copied!
                  </span>
                </div>
                <div
                  @click="copyCode(promo.code)"
                  class="relative flex items-center justify-between px-4 py-3 bg-gradient-to-r from-violet-50 to-fuchsia-50 border-2 border-dashed border-violet-200 rounded-xl cursor-pointer group/copy hover:from-violet-100 hover:to-fuchsia-100 hover:border-violet-300 transition-all overflow-hidden"
                >
                  <span class="text-xl font-extrabold font-mono tracking-[0.2em] text-violet-800">{{ promo.code }}</span>
                  <span class="flex items-center gap-1.5 text-xs font-bold text-violet-600 bg-white/80 px-3 py-1.5 rounded-lg shadow-sm group-hover/copy:bg-white group-hover/copy:shadow transition-all">
                    <svg v-if="copiedCode !== promo.code" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <svg v-else class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    {{ copiedCode === promo.code ? 'Copied!' : 'Copy' }}
                  </span>
                  <!-- Click ripple effect -->
                  <span class="absolute inset-0 bg-gradient-to-r from-violet-400/10 to-fuchsia-400/10 opacity-0 group-hover/copy:opacity-100 transition-opacity pointer-events-none"></span>
                </div>
              </div>

              <!-- Min order requirement -->
              <div class="flex items-center gap-1.5 text-sm text-gray-500">
                <span>🛒</span>
                <span v-if="promo.min_order_amount > 0">
                  Min. order: <strong class="text-gray-700">${{ promo.min_order_amount.toFixed(2) }}</strong>
                </span>
                <span v-else class="flex items-center gap-1">
                  <svg class="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <strong class="text-emerald-600 font-semibold">No minimum order</strong>
                </span>
              </div>
            </div>

            <!-- CTA Button -->
            <div class="px-6 pb-6">
              <router-link to="/products"
                class="flex items-center justify-center gap-2 w-full py-3 bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white font-bold rounded-xl hover:from-violet-700 hover:to-fuchsia-600 transition-all shadow-md shadow-violet-200/40 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
              >
                Shop Now
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </router-link>
            </div>
          </div>
        </div>

        <!-- How to Use Section -->
        <div class="mt-12 bg-white rounded-2xl border border-gray-100 p-6 sm:p-8 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-3 mb-8">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-200/40">
              <span class="text-lg text-white font-bold">?</span>
            </div>
            <h3 class="text-xl font-bold text-gray-900">How to Use a Promo Code</h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div class="relative flex flex-col items-center text-center">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center mb-4 shadow-sm">
                <span class="text-2xl">📋</span>
              </div>
              <div class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold shadow-md">1</div>
              <p class="text-base font-semibold text-gray-900 mb-1">Copy the Code</p>
              <p class="text-sm text-gray-500">Click on any promo code above to copy it to your clipboard</p>
            </div>

            <div class="relative flex flex-col items-center text-center">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center mb-4 shadow-sm">
                <span class="text-2xl">🛒</span>
              </div>
              <div class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold shadow-md">2</div>
              <p class="text-base font-semibold text-gray-900 mb-1">Shop &amp; Add to Cart</p>
              <p class="text-sm text-gray-500">Browse products and add your favorites to the cart</p>
            </div>

            <div class="relative flex flex-col items-center text-center">
              <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-100 to-fuchsia-100 border border-violet-200 flex items-center justify-center mb-4 shadow-sm">
                <span class="text-2xl">🎉</span>
              </div>
              <div class="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-bold shadow-md">3</div>
              <p class="text-base font-semibold text-gray-900 mb-1">Apply at Checkout</p>
              <p class="text-sm text-gray-500">Paste the code in the promo field and enjoy your discount!</p>
            </div>
          </div>
        </div>

        <!-- Bottom CTA Banner -->
        <div class="mt-8 relative overflow-hidden bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 rounded-2xl p-8 sm:p-10 text-center shadow-lg">
          <div class="absolute inset-0 opacity-10">
            <div class="absolute -top-10 -right-10 w-40 h-40 bg-white rounded-full blur-3xl"></div>
            <div class="absolute -bottom-10 -left-10 w-48 h-48 bg-white rounded-full blur-3xl"></div>
          </div>
          <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 24px 24px;"></div>

          <div class="relative">
            <h3 class="text-2xl sm:text-3xl font-bold text-white mb-3">Ready to Start Saving?</h3>
            <p class="text-violet-100 max-w-md mx-auto mb-6">Browse our collection and grab your favorites with these exclusive deals</p>
            <router-link to="/products"
              class="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-violet-600 font-bold rounded-xl hover:bg-violet-50 hover:-translate-y-0.5 transition-all shadow-xl shadow-black/10"
            >
              Start Shopping
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.6s ease-out both;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes floatShape {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  25% { transform: translateY(-15px) rotate(5deg); }
  50% { transform: translateY(-8px) rotate(-3deg); }
  75% { transform: translateY(-18px) rotate(4deg); }
}
</style>
