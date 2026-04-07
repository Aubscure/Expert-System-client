<script setup lang="ts">
import { useAuthStore } from '~/stores/auth.store'

const authStore = useAuthStore()
const route     = useRoute()

const navItems = [
  { label: 'Dashboard',       path: '/expert' },
  { label: 'Questionnaires',  path: '/expert/questionnaires' },
]

function isActive(path: string) {
  if (path === '/expert') return route.path === '/expert'
  return route.path.startsWith(path)
}
</script>

<template>
  <div class="min-h-screen bg-stone-50 flex">
    <aside class="hidden lg:flex lg:flex-col w-60 bg-white border-r border-stone-200 shrink-0">
      <div class="px-6 py-6 border-b border-stone-100">
        <h1 class="font-display text-xl text-stone-900">MindCheck</h1>
        <p class="text-xs text-stone-400 mt-0.5">Expert Portal</p>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-1">
        <NuxtLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
          :class="isActive(item.path)
            ? 'bg-stone-900 text-white'
            : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="px-4 py-4 border-t border-stone-100">
        <div class="flex items-center gap-3">
          <div class="h-8 w-8 rounded-full bg-stone-200 flex items-center justify-center text-xs font-semibold text-stone-600">
            {{ authStore.user?.name?.charAt(0).toUpperCase() }}
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-stone-800 truncate">{{ authStore.user?.name }}</p>
            <p class="text-xs text-stone-400">Expert</p>
          </div>
          <button class="text-stone-400 hover:text-red-500 transition-colors" @click="authStore.logout()">
            <svg class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 4.25A2.25 2.25 0 015.25 2h5.5A2.25 2.25 0 0113 4.25v2a.75.75 0 01-1.5 0v-2a.75.75 0 00-.75-.75h-5.5a.75.75 0 00-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 00.75-.75v-2a.75.75 0 011.5 0v2A2.25 2.25 0 0110.75 18h-5.5A2.25 2.25 0 013 15.75V4.25z" clip-rule="evenodd" />
              <path fill-rule="evenodd" d="M6 10a.75.75 0 01.75-.75h9.546l-1.048-.943a.75.75 0 111.004-1.114l2.5 2.25a.75.75 0 010 1.114l-2.5 2.25a.75.75 0 11-1.004-1.114l1.048-.943H6.75A.75.75 0 016 10z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    </aside>

    <div class="flex-1 flex flex-col min-w-0">
      <main class="flex-1 p-6 lg:p-8">
        <slot />
      </main>
    </div>
  </div>
</template>