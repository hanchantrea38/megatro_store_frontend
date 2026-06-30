<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api'
import type { Order } from '@/types'

const route = useRoute()
const order = ref<Order | null>(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const { data } = await api.get(`/orders/${route.params.id}`)
    order.value = data
  } finally {
    loading.value = false
  }
})

const statusConfig = computed(() => {
  switch (order.value?.status) {
    case 'completed':
      return { bg: 'bg-green-50 text-green-700 border-green-200', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' }
    case 'cancelled':
      return { bg: 'bg-red-50 text-red-700 border-red-200', icon: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' }
    default:
      return { bg: 'bg-amber-50 text-amber-700 border-amber-200', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' }
  }
})
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 py-8">
    <!-- Breadcrumb -->
    <nav class="flex items-center gap-2 text-sm text-gray-500 mb-6">
      <router-link to="/" class="hover:text-indigo-600 transition-colors">Home</router-link>
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
      <router-link to="/orders" class="hover:text-indigo-600 transition-colors">Orders</router-link>
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg>
      <span class="text-gray-900 font-medium">Order #{{ order?.order_number }}</span>
    </nav>

    <!-- Loading State -->
    <div v-if="loading" class="bg-white rounded-2xl border border-gray-100 p-8">
      <div class="space-y-6">
        <div class="grid grid-cols-2 gap-6">
          <div v-for="i in 4" :key="i" class="space-y-2">
            <div class="h-4 bg-gray-100 rounded animate-pulse w-20"></div>
            <div class="h-6 bg-gray-100 rounded animate-pulse w-32"></div>
          </div>
        </div>
        <div class="h-20 bg-gray-100 rounded animate-pulse"></div>
      </div>
    </div>

    <!-- Order Details -->
    <div v-else-if="order">
      <!-- Order Header Card -->
      <div class="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 mb-6 shadow-sm">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div>
            <p class="text-sm text-gray-500 mb-1">Order Number</p>
            <p class="text-xl font-bold text-gray-900">#{{ order.order_number }}</p>
          </div>
          <span class="inline-flex items-center gap-1.5 px-4 py-1.5 text-sm font-semibold rounded-full border" :class="statusConfig.bg">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="statusConfig.icon" />
            </svg>
            {{ order.status.charAt(0).toUpperCase() + order.status.slice(1) }}
          </span>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p class="text-sm text-gray-500">Order Date</p>
            <p class="font-semibold text-gray-900 mt-1">{{ new Date(order.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Amount</p>
            <p class="text-2xl font-bold text-indigo-600 mt-1">${{ parseFloat(order.total).toFixed(2) }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Items</p>
            <p class="font-semibold text-gray-900 mt-1">{{ order.items?.length || 0 }} product{{ order.items?.length !== 1 ? 's' : '' }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-500">Payment</p>
            <p class="font-semibold text-gray-900 mt-1">Completed</p>
          </div>
        </div>
      </div>

      <!-- Order Items Card -->
      <div class="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
        <h2 class="text-lg font-bold text-gray-900 mb-6 flex items-center gap-3">
          <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
          Order Items
        </h2>

        <div class="divide-y divide-gray-100">
          <div v-for="item in order.items" :key="item.id" class="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
            <router-link :to="`/products/${item.product.id}`" class="shrink-0">
              <div class="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden">
                <img v-if="item.product.primary_image" :src="'http://localhost:8000/storage/' + item.product.primary_image.image" class="w-full h-full object-cover" />
                <div v-else class="w-full h-full flex items-center justify-center text-gray-300">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
              </div>
            </router-link>
            <div class="flex-1 min-w-0">
              <router-link :to="`/products/${item.product.id}`" class="text-sm font-medium text-gray-900 hover:text-indigo-600 transition-colors line-clamp-1">
                {{ item.product.name }}
              </router-link>
              <p class="text-xs text-gray-500 mt-0.5">${{ parseFloat(item.price).toFixed(2) }} x {{ item.quantity }}</p>
            </div>
            <p class="font-bold text-gray-900">${{ (parseFloat(item.price) * item.quantity).toFixed(2) }}</p>
          </div>
        </div>

        <!-- Totals -->
        <div class="pt-6 mt-2 border-t border-gray-100 space-y-2">
          <div v-if="parseFloat(order.discount_amount) > 0" class="flex justify-between items-center text-sm">
            <span class="text-green-600">Discount applied</span>
            <span class="text-green-600 font-medium">-${{ parseFloat(order.discount_amount).toFixed(2) }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-base font-semibold text-gray-900">Total</span>
            <span class="text-xl font-bold text-indigo-600">${{ parseFloat(order.total).toFixed(2) }}</span>
          </div>
        </div>
      </div>

      <!-- Back Button -->
      <div class="mt-6">
        <router-link to="/orders" class="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 12H5m7 7l-7-7 7-7" /></svg>
          Back to Orders
        </router-link>
      </div>
    </div>

    <!-- Error State -->
    <div v-else class="text-center py-16 bg-white rounded-2xl border border-gray-100">
      <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <h3 class="text-lg font-semibold text-gray-900 mb-1">Order not found</h3>
      <p class="text-gray-500 mb-6">The order you're looking for doesn't exist</p>
      <router-link to="/orders" class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">View My Orders</router-link>
    </div>
  </div>
</template>
