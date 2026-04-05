<!-- app/pages/expert/index.vue -->
<script setup lang="ts">
import { useAuthStore } from '~/stores/auth.store'

definePageMeta({
  ssr: false,
  middleware: 'auth',
})

const authStore = useAuthStore()
</script>

<template>
  <div class="min-h-screen bg-stone-50 flex items-center justify-center">
    <div class="text-center">
      <h1 class="font-display text-3xl text-stone-900">Expert Dashboard</h1>
      <p class="mt-2 text-stone-500">Welcome, {{ authStore.user?.name }}</p>
      <button
        class="mt-6 text-sm text-stone-400 hover:text-stone-700 underline"
        @click="authStore.logout()"
      >
        Sign out
      </button>
    </div>
  </div>
</template>