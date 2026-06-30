<script setup lang="ts">
const stats = [
  { value: '50+', label: 'Curated Products' },
  { value: '200+', label: 'Happy Customers' },
  { value: '10+', label: 'Trusted Suppliers' },
  { value: '100%', label: 'Dedication & Love' },
]

const team = [
  {
    name: 'You',
    role: 'Founder & Owner',
    initials: 'ME',
    gradient: 'from-indigo-500 to-purple-600',
    bio: 'The heart behind this store. Every product is personally selected, every order is handled with care, and every customer matters. Building this dream one step at a time.',
  },
  {
    name: 'Your Team',
    role: 'Growing Together',
    initials: 'TEAM',
    gradient: 'from-emerald-500 to-teal-600',
    bio: 'As we grow, we\'re building a small but passionate team who shares the same vision — to provide quality products and genuine care to every customer who walks through our doors.',
  },
  {
    name: 'Our Suppliers',
    role: 'Trusted Partners',
    initials: 'SP',
    gradient: 'from-amber-500 to-orange-600',
    bio: 'We partner with suppliers who believe in quality and fairness. People we\'ve met, shaken hands with, and trust to deliver the best for you.',
  },
  {
    name: 'Our Customers',
    role: 'The Real Heroes',
    initials: 'YOU',
    gradient: 'from-rose-500 to-pink-600',
    bio: 'Every review, every message, every repeat order fuels our passion. You\'re not just customers — you\'re the reason we wake up excited every morning.',
  },
]

const values = [
  {
    icon: 'quality',
    title: 'Quality Over Quantity',
    description: 'We\'d rather have 50 amazing products than 500 mediocre ones. Every item in our store is something we\'d proudly use ourselves.',
    color: 'indigo',
  },
  {
    icon: 'trust',
    title: 'Honesty First',
    description: 'No hidden fees, no exaggerated claims, no fine print. If we say it, we mean it. If there\'s an issue, we fix it. Simple as that.',
    color: 'emerald',
  },
  {
    icon: 'innovation',
    title: 'Always Learning',
    description: 'We\'re new and we\'re proud of it. Every day brings a lesson, and we pour that learning back into making your experience better.',
    color: 'amber',
  },
  {
    icon: 'community',
    title: 'People Over Profit',
    description: 'You\'re not a number to us. Every conversation matters, every piece of feedback shapes our next move. This is a people-first business.',
    color: 'rose',
  },
]

const milestones = [
  { year: 'The Idea', title: 'A Dream Takes Shape', description: 'The spark — realizing that shopping online should feel personal, trustworthy, and exciting. Decided to build something different.' },
  { year: 'The Launch', title: 'Opening Our Doors', description: 'With a handful of carefully chosen products and a heart full of hope, we launched. Our first customer? We still remember their name.' },
  { year: 'The Growth', title: 'Every Order Counts', description: 'Order by order, review by review, word started spreading. Each sale wasn\'t just revenue — it was a vote of trust we don\'t take lightly.' },
  { year: 'The Future', title: 'This Is Just the Beginning', description: 'We\'re still small, still learning, and still dreaming big. But one thing is certain — we\'re in this for the long haul, and you\'re coming along.' },
]
</script>

<template>
  <div class="overflow-hidden">
    <!-- ===== HERO SECTION ===== -->
    <section class="relative min-h-[70vh] flex items-center overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900">
        <div class="absolute inset-0 opacity-20">
          <div class="absolute top-1/3 left-1/4 w-96 h-96 bg-indigo-500 rounded-full blur-[128px] animate-pulse"></div>
          <div class="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500 rounded-full blur-[128px] animate-pulse" style="animation-delay: 1s"></div>
        </div>
        <div class="absolute inset-0 opacity-[0.04]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 40px 40px;"></div>
      </div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 w-full">
        <div class="max-w-3xl mx-auto text-center">
          <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-sm text-white/90 mb-6 border border-white/10">
            <span class="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse"></span>
            About Our Store
          </div>
          <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-[1.1] tracking-tight">
            Small Store,<br />
            <span class="bg-gradient-to-r from-indigo-200 via-purple-200 to-pink-200 bg-clip-text text-transparent">Big Heart</span>
          </h1>
          <p class="text-lg md:text-xl text-white/70 max-w-2xl mx-auto leading-relaxed">
            We're not a giant corporation with endless resources. We're a small team of passionate people who genuinely care 
            about what we do and who we serve. Every product, every package, every message — it's all personal.
          </p>
          <div class="flex items-center justify-center gap-3 mt-8">
            <router-link to="/products" class="inline-flex items-center gap-2 px-6 py-3 bg-white text-indigo-900 rounded-xl font-semibold text-sm hover:shadow-xl transition-all hover:-translate-y-0.5">
              Explore Products
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </router-link>
            <router-link to="/contact" class="inline-flex items-center gap-2 px-6 py-3 border-2 border-white/20 text-white rounded-xl font-semibold text-sm hover:bg-white/10 transition-all">
              Say Hello
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
            </router-link>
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

    <!-- ===== STATS STRIP ===== -->
    <section class="relative -mt-16 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div v-for="(stat, index) in stats" :key="index" class="text-center group">
              <p class="text-3xl sm:text-4xl font-extrabold bg-gradient-to-br from-indigo-600 to-purple-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300 inline-block">
                {{ stat.value }}
              </p>
              <p class="text-sm text-gray-500 mt-1.5 font-medium">{{ stat.label }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== OUR STORY ===== -->
    <section class="py-20 md:py-28">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Our Story</span>
            <h2 class="text-3xl md:text-4xl font-bold text-gray-900 mt-3 mb-6">From a Simple Idea<br />to Your Doorstep</h2>
            <div class="space-y-4 text-gray-600 leading-relaxed">
              <p>It started with a frustration — the feeling that online shopping had lost its soul. Big faceless stores, automated responses, and products that never looked as good as the photos. We thought: <strong>it doesn't have to be this way.</strong></p>
              <p>So we started small. Really small. A handful of products we genuinely believed in, packed with our own hands, and shipped with a personal note. No fancy warehouse. No investor meetings. Just a dream, a laptop, and a whole lot of heart.</p>
              <p>Today, we're still small by choice. Every product in our store is something we've personally vetted. Every order is packed with care. And every customer message? It lands in an inbox that a real human reads and responds to. <strong>That's the promise we make, and it's one we'll never break.</strong></p>
            </div>
            <div class="flex items-center gap-4 mt-8 p-4 bg-indigo-50 rounded-xl">
              <div class="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shrink-0">
                <svg class="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <div>
                <p class="text-sm font-semibold text-gray-900">Our Promise to You</p>
                <p class="text-sm text-gray-600">Not happy with your purchase? We'll make it right. No hassle, no runaround. Just honest, human service.</p>
              </div>
            </div>
          </div>
          <div class="relative">
            <div class="relative bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 rounded-3xl p-8 sm:p-12 border border-indigo-100">
              <!-- Timeline -->
              <div class="space-y-8">
                <div v-for="(milestone, index) in milestones" :key="index" class="relative pl-8 border-l-2 border-indigo-200 last:border-transparent group">
                  <div class="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-2 border-indigo-500 group-hover:bg-indigo-500 group-hover:scale-125 transition-all duration-300"></div>
                  <span class="text-xs font-bold text-indigo-600 uppercase tracking-wider">{{ milestone.year }}</span>
                  <h4 class="text-sm font-bold text-gray-900 mt-1">{{ milestone.title }}</h4>
                  <p class="text-sm text-gray-500 mt-0.5">{{ milestone.description }}</p>
                </div>
              </div>
            </div>
            <!-- Decorative blob -->
            <div class="absolute -bottom-6 -right-6 w-32 h-32 bg-indigo-100 rounded-full blur-2xl opacity-60 -z-10"></div>
            <div class="absolute -top-6 -left-6 w-24 h-24 bg-purple-100 rounded-full blur-2xl opacity-60 -z-10"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== MISSION & VISION ===== -->
    <section class="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid md:grid-cols-2 gap-8">
          <div class="bg-white rounded-2xl p-8 sm:p-10 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300 group">
            <div class="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
            <p class="text-gray-600 leading-relaxed">To prove that small businesses can deliver big love. We're here to show that you don't need a billion-dollar budget to treat customers right — just genuine care, quality products, and the willingness to go the extra mile for every single person who trusts us.</p>
          </div>
          <div class="bg-white rounded-2xl p-8 sm:p-10 border border-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300 group">
            <div class="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-purple-200 group-hover:scale-110 transition-all duration-300">
              <svg class="w-7 h-7 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
              </svg>
            </div>
            <h3 class="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
            <p class="text-gray-600 leading-relaxed">To build a community, not just a customer base. A place where people come back not just for great products, but because they know who's behind the screen. We dream of growing without losing what makes us special — the human touch.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== OUR VALUES ===== -->
    <section class="py-20 md:py-28">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Our Values</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">How We Do Things</h2>
          <p class="text-gray-500 mt-3 max-w-2xl mx-auto">Simple principles that guide everything we do — no corporate jargon, just how we genuinely operate</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="(value, index) in values" :key="index"
            class="group bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 hover:border-indigo-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
            <div :class="[
              'w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:scale-110 transition-all duration-300',
              value.color === 'indigo' ? 'bg-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white' :
              value.color === 'emerald' ? 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white' :
              value.color === 'amber' ? 'bg-amber-100 text-amber-600 group-hover:bg-amber-600 group-hover:text-white' :
              'bg-rose-100 text-rose-600 group-hover:bg-rose-600 group-hover:text-white'
            ]">
              <svg v-if="value.icon === 'quality'" class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="value.icon === 'trust'" class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v3.75m0-10.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.75h-.152c-3.196 0-6.1-1.249-8.25-3.286zm0 13.036h.008v.008H12v-.008z" />
              </svg>
              <svg v-else-if="value.icon === 'innovation'" class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m3.75 2.383a14.406 14.406 0 01-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 10-7.517 0c.85.493 1.509 1.333 1.509 2.316V18" />
              </svg>
              <svg v-else class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
            </div>
            <h3 class="text-lg font-bold text-gray-900 mb-2">{{ value.title }}</h3>
            <p class="text-sm text-gray-500 leading-relaxed">{{ value.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== MEET THE TEAM ===== -->
    <section class="py-20 bg-gradient-to-b from-gray-50 to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="inline-block text-sm font-semibold text-indigo-600 uppercase tracking-[0.2em] mb-3 bg-indigo-50 px-4 py-1.5 rounded-full">Our People</span>
          <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mt-3">The Faces Behind the Store</h2>
          <p class="text-gray-500 mt-3 max-w-2xl mx-auto">We may be small, but every person (and partner) plays a huge role in making this dream work</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div v-for="(member, index) in team" :key="index"
            class="group bg-white rounded-2xl p-6 sm:p-8 border border-gray-100 hover:border-indigo-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center">
            <div :class="[
              'w-20 h-20 rounded-2xl bg-gradient-to-br flex items-center justify-center mx-auto mb-5 text-white text-2xl font-bold shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300',
              member.gradient
            ]">
              {{ member.initials }}
            </div>
            <h3 class="text-lg font-bold text-gray-900">{{ member.name }}</h3>
            <p class="text-sm font-medium text-indigo-600 mb-3">{{ member.role }}</p>
            <p class="text-sm text-gray-500 leading-relaxed">{{ member.bio }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== CTA BANNER ===== -->
    <section class="relative overflow-hidden bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 py-20">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-3xl"></div>
      <div class="absolute bottom-0 left-0 w-80 h-80 bg-purple-400/10 rounded-full translate-y-1/3 -translate-x-1/4 blur-3xl"></div>
      <div class="absolute inset-0 opacity-[0.03]" style="background-image: radial-gradient(circle, white 1px, transparent 1px); background-size: 30px 30px;"></div>

      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div class="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white/80 mb-6 border border-white/10">
          <span class="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
          You're invited!
        </div>
        <h2 class="text-3xl md:text-5xl font-bold text-white mb-4 leading-tight">Be Part of Our Journey</h2>
        <p class="text-indigo-200 text-lg mb-10 max-w-2xl mx-auto">Every order, every review, every share helps a small dream grow a little bigger. Thank you for being here.</p>
        <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
          <router-link to="/register" class="group relative px-8 py-4 bg-white text-indigo-700 rounded-xl font-semibold text-lg shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1 overflow-hidden">
            <span class="relative z-10 flex items-center gap-2">
              Join the Family
              <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
            </span>
            <div class="absolute inset-0 bg-gradient-to-r from-indigo-50 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </router-link>
          <router-link to="/products" class="group px-8 py-4 border-2 border-white/30 text-white rounded-xl font-semibold text-lg hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm">
            <span class="flex items-center gap-2">
              Shop Our Store
              <svg class="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </span>
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>
