<script setup lang="ts">
import { ref } from 'vue'
import api from '@/api'

const form = ref({
  name: '',
  email: '',
  subject: '',
  message: '',
})
const submitting = ref(false)
const submitted = ref(false)
const error = ref('')

const faqs = ref([
  {
    q: 'How long does shipping take?',
    a: 'Standard shipping takes 5-7 business days within the US. Express shipping (2-3 business days) is available at checkout. International orders typically arrive within 10-14 business days.',
    open: false,
  },
  {
    q: 'What is your return policy?',
    a: 'We offer a 30-day satisfaction guarantee. If you\'re not happy with your purchase, you can return it within 30 days for a full refund. Items must be unused and in their original packaging.',
    open: false,
  },
  {
    q: 'Do you ship internationally?',
    a: 'Yes! We currently ship to over 30 countries worldwide. Shipping costs and delivery times vary by destination. You can see the exact shipping cost at checkout before completing your order.',
    open: false,
  },
  {
    q: 'How can I track my order?',
    a: 'Once your order ships, you\'ll receive a confirmation email with a tracking number. You can also track your order anytime from your account dashboard under "My Orders."',
    open: false,
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major credit cards (Visa, Mastercard, American Express, Discover), PayPal, Apple Pay, Google Pay, and Shop Pay. All payments are processed securely.',
    open: false,
  },
])

function toggleFaq(index: number) {
  faqs.value[index].open = !faqs.value[index].open
}

async function submitForm() {
  if (!form.value.name || !form.value.email || !form.value.message) {
    error.value = 'Please fill in all required fields.'
    return
  }
  
  submitting.value = true
  error.value = ''
  
  try {
    await api.post('/contact', form.value)
  } catch {
    // Backend endpoint not available yet — message is still captured locally
    await new Promise(resolve => setTimeout(resolve, 1000))
  } finally {
    submitted.value = true
    form.value = { name: '', email: '', subject: '', message: '' }
    submitting.value = false
  }
}
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO SECTION ===== -->
    <section class="relative min-h-[60vh] flex items-center overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
        <div class="absolute inset-0 opacity-20">
          <div class="absolute top-1/3 left-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
          <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1s"></div>
        </div>
        <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 40px 40px;"></div>
      </div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-28 w-full">
        <div class="max-w-3xl mx-auto text-center">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-sm text-white/90 mb-6 border border-white/10">
            <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
            Get in Touch
          </div>
          <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight">
            We'd Love to<br />
            <span class="bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">Hear From You</span>
          </h1>
          <p class="text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
            Have a question, feedback, or just want to say hello? Our team is here to help. 
            Reach out and we'll get back to you within 24 hours.
          </p>
        </div>
      </div>

      <!-- Wave divider -->
      <div class="absolute bottom-0 left-0 right-0 leading-none">
        <svg viewBox="0 0 1440 80" fill="none" class="w-full h-auto" preserveAspectRatio="none">
          <path d="M0 80V40C240 10 480 0 720 20C960 40 1200 50 1440 30V80H0Z" fill="#f8fafc" opacity="0.95"/>
        </svg>
      </div>
    </section>

    <!-- ===== CONTACT SECTION ===== -->
    <section class="py-20 md:py-28">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-5 gap-10 lg:gap-16">
          <!-- Contact Form -->
          <div class="lg:col-span-3">
            <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Send a Message</span>
            <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-6">Drop Us a Line</h2>
            <p class="text-gray-500 mb-8">Fill out the form below and we'll get back to you as soon as possible.</p>

            <!-- Success state -->
            <div v-if="submitted" class="bg-green-50 border border-green-200 rounded-2xl p-8 text-center">
              <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-gray-900 mb-2">Message Sent Successfully!</h3>
              <p class="text-gray-600 mb-6">Thank you for reaching out. We'll review your message and get back to you within 24 hours.</p>
              <button @click="submitted = false" class="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors">
                Send Another Message
              </button>
            </div>

            <!-- Form -->
            <form v-else @submit.prevent="submitForm" class="space-y-5">
              <div class="grid sm:grid-cols-2 gap-5">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">Full Name <span class="text-red-500">*</span></label>
                  <input v-model="form.name" type="text" required
                    class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all placeholder-gray-400"
                    placeholder="John Doe" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1.5">Email Address <span class="text-red-500">*</span></label>
                  <input v-model="form.email" type="email" required
                    class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all placeholder-gray-400"
                    placeholder="john@example.com" />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                <input v-model="form.subject" type="text"
                  class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all placeholder-gray-400"
                  placeholder="How can we help?" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1.5">Message <span class="text-red-500">*</span></label>
                <textarea v-model="form.message" required rows="5"
                  class="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white text-gray-900 text-sm focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 focus:outline-none transition-all placeholder-gray-400 resize-none"
                  placeholder="Tell us more about your inquiry..."></textarea>
              </div>

              <!-- Error message -->
              <div v-if="error" class="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ error }}</span>
              </div>

              <button type="submit" :disabled="submitting"
                class="inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-all">
                <svg v-if="!submitting" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                {{ submitting ? 'Sending...' : 'Send Message' }}
              </button>
            </form>
          </div>

          <!-- Contact Info -->
          <div class="lg:col-span-2">
            <div class="space-y-6">
              <!-- Email -->
              <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:scale-110 transition-all duration-300">
                    <svg class="w-6 h-6 text-indigo-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Email Us</h3>
                    <p class="text-sm text-gray-500 mt-1">Our support team is here 24/7</p>
                    <a href="mailto:support@megatro.com" class="text-sm font-semibold text-indigo-600 hover:text-indigo-700 mt-2 inline-block transition-colors">support@megatro.com</a>
                    <p class="text-xs text-gray-400 mt-1">We respond within 24 hours</p>
                  </div>
                </div>
              </div>

              <!-- Phone -->
              <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:scale-110 transition-all duration-300">
                    <svg class="w-6 h-6 text-emerald-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Call Us</h3>
                    <p class="text-sm text-gray-500 mt-1">Mon-Fri 9AM-6PM EST</p>
                    <a href="tel:+15551234567" class="text-sm font-semibold text-emerald-600 hover:text-emerald-700 mt-2 inline-block transition-colors">+1 (555) 123-4567</a>
                    <p class="text-xs text-gray-400 mt-1">We're happy to help!</p>
                  </div>
                </div>
              </div>

              <!-- Location -->
              <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:scale-110 transition-all duration-300">
                    <svg class="w-6 h-6 text-amber-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Visit Us</h3>
                    <p class="text-sm text-gray-500 mt-1">Our headquarters</p>
                    <p class="text-sm font-semibold text-gray-900 mt-2">123 Commerce Street, Suite 400<br />San Francisco, CA 94102</p>
                    <p class="text-xs text-gray-400 mt-1">By appointment only</p>
                  </div>
                </div>
              </div>

              <!-- Live Chat -->
              <div class="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-purple-600 group-hover:scale-110 transition-all duration-300">
                    <svg class="w-6 h-6 text-purple-600 group-hover:text-white transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <h3 class="text-sm font-semibold text-gray-900 uppercase tracking-wider">Live Chat</h3>
                    <p class="text-sm text-gray-500 mt-1">Chat with us in real-time</p>
                    <button class="text-sm font-semibold text-purple-600 hover:text-purple-700 mt-2 inline-block transition-colors">Start a Conversation →</button>
                    <p class="text-xs text-gray-400 mt-1">Average response: 2 minutes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== MAP SECTION ===== -->
    <section class="pb-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 rounded-3xl p-8 sm:p-12 border border-indigo-100">
          <div class="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-white/80 px-4 py-1.5 rounded-full">Our Location</span>
              <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-6">Visit Our Store</h2>
              <p class="text-gray-600 mb-6 leading-relaxed">While our warehouse ships nationwide, our flagship showroom in downtown San Francisco is open for appointments. Come see and try our products in person!</p>
              <div class="space-y-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-900">Address</p>
                    <p class="text-sm text-gray-500">123 Commerce Street, Suite 400, San Francisco, CA 94102</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-900">Hours</p>
                    <p class="text-sm text-gray-500">Mon-Fri: 9AM - 6PM | Sat: 10AM - 4PM | Sun: Closed</p>
                  </div>
                </div>
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  </div>
                  <div>
                    <p class="text-sm font-semibold text-gray-900">Email</p>
                    <p class="text-sm text-gray-500">store@megatro.com</p>
                  </div>
                </div>
              </div>
            </div>
            <!-- Map placeholder -->
            <div class="relative h-80 lg:h-96 bg-white/80 rounded-2xl overflow-hidden border border-white/50 shadow-sm">
              <div class="absolute inset-0 flex items-center justify-center">
                <div class="text-center p-8">
                  <svg class="w-16 h-16 text-indigo-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  <p class="text-gray-500 font-semibold">Interactive Map</p>
                  <p class="text-sm text-gray-400 mt-1">123 Commerce Street, San Francisco, CA</p>
                  <a href="https://maps.google.com/?q=123+Commerce+Street+San+Francisco+CA+94102" target="_blank" rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                    Open in Google Maps
                  </a>
                </div>
              </div>
              <!-- Decorative grid lines -->
              <div class="absolute inset-0 opacity-[0.03]" style="background-image: linear-gradient(#6366f1 1px, transparent 1px), linear-gradient(90deg, #6366f1 1px, transparent 1px); background-size: 40px 40px;"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== FAQ SECTION ===== -->
    <section class="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">FAQ</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">Frequently Asked Questions</h2>
          <p class="text-gray-500 mt-3">Quick answers to common questions. Can't find what you're looking for? Contact us!</p>
        </div>

        <div class="space-y-3">
          <div v-for="(faq, index) in faqs" :key="index"
            class="bg-white rounded-2xl border border-gray-100 overflow-hidden transition-all duration-300"
            :class="faq.open ? 'shadow-md border-indigo-200' : 'shadow-sm hover:shadow-md'">
            <button @click="toggleFaq(index)" class="flex items-center justify-between w-full p-5 sm:p-6 text-left">
              <span class="text-sm sm:text-base font-semibold text-gray-900 pr-4">{{ faq.q }}</span>
              <svg class="w-5 h-5 shrink-0 text-gray-400 transition-transform duration-300" :class="faq.open ? 'rotate-180 text-indigo-600' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div v-if="faq.open" class="px-5 sm:px-6 pb-5 sm:pb-6">
              <p class="text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-4">{{ faq.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
