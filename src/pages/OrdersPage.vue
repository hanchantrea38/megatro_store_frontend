<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/api'
import type { Order } from '@/types'

const orders = ref<Order[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const { data } = await api.get('/orders')
    orders.value = data.data
  } finally {
    loading.value = false
  }
})

function statusBadgeClass(status: string) {
  switch (status) {
    case 'completed': return 'bg-green-50 text-green-700 border-green-200'
    case 'cancelled': return 'bg-red-50 text-red-700 border-red-200'
    default: return 'bg-amber-50 text-amber-700 border-amber-200'
  }
}

function statusIcon(status: string) {
  switch (status) {
    case 'completed': return 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    case 'cancelled': return 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z'
    default: return 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
  }
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900">My Orders</h1>
      <p class="text-gray-500 mt-1">Track and manage your orders</p>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="space-y-4">
      <div v-for="i in 3" :key="i" class="bg-white rounded-xl border border-gray-100 p-6">
        <div class="flex justify-between">
          <div class="space-y-2">
            <div class="h-4 bg-gray-100 rounded animate-pulse w-32"></div>
            <div class="h-6 bg-gray-100 rounded animate-pulse w-20"></div>
          </div>
          <div class="space-y-2 text-right">
            <div class="h-5 bg-gray-100 rounded animate-pulse w-24 ml-auto"></div>
            <div class="h-4 bg-gray-100 rounded animate-pulse w-16 ml-auto"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="orders.length === 0" class="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <svg class="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      <h3 class="text-lg font-semibold text-gray-900 mb-1">No orders yet</h3>
      <p class="text-gray-500 mb-6">Start shopping to see your orders here</p>
      <router-link to="/products" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">Browse Products</router-link>
    </div>

    <!-- Orders List -->
    <div v-else class="space-y-4">
      <div v-for="order in orders" :key="order.id"
        class="group bg-white rounded-xl border border-gray-100 p-6 hover:shadow-lg transition-shadow cursor-pointer"
        @click="$router.push(`/orders/${order.id}`)">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center shrink-0">
              <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p class="text-sm text-gray-500">Order #{{ order.order_number }}</p>
              <p class="text-lg font-bold text-gray-900 mt-0.5">${{ parseFloat(order.total).toFixed(2) }}</p>
            </div>
          </div>
          <div class="flex items-center gap-4 sm:text-right">
            <div>
              <span class="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border" :class="statusBadgeClass(order.status)">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="statusIcon(order.status)" />
                </svg>
                {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
              </span>
              <p class="text-xs text-gray-400 mt-1.5">{{ new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) }}</p>
            </div>
            <svg class="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
