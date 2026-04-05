<!-- app/pages/login.vue -->
<script setup lang="ts">
import { useAuthStore } from '~/stores/auth.store'

definePageMeta({
  ssr: false,
  middleware: 'guest',
})

const authStore = useAuthStore()
const error     = ref<string | null>(null)
const loading   = ref(false)

const form = reactive({
  email:    '',
  password: '',
  role:     'expert' as 'admin' | 'expert',
})

async function handleLogin() {
  loading.value = true
  error.value   = null

  try {
    await authStore.login(form)
    await navigateTo(authStore.isAdmin ? '/admin' : '/expert')
  } catch (err: any) {
    error.value = err?.data?.message ?? 'Login failed. Please check your credentials.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-stone-50 px-4">
    <div class="w-full max-w-sm">

      <div class="mb-10 text-center">
        <h1 class="font-display text-4xl text-stone-900">MindCheck</h1>
        <p class="mt-2 text-sm text-stone-500">Staff Portal</p>
      </div>

      <BaseAlert v-if="error" type="error" :message="error" class="mb-6" />

      <form class="space-y-5" @submit.prevent="handleLogin">

        <!-- Role toggle -->
        <div class="flex rounded-xl overflow-hidden border border-stone-200 text-sm font-medium">
          <button
            type="button"
            class="flex-1 py-2.5 transition-colors"
            :class="form.role === 'expert' ? 'bg-stone-900 text-white' : 'text-stone-500 hover:bg-stone-100'"
            @click="form.role = 'expert'"
          >
            Expert
          </button>
          <button
            type="button"
            class="flex-1 py-2.5 transition-colors"
            :class="form.role === 'admin' ? 'bg-stone-900 text-white' : 'text-stone-500 hover:bg-stone-100'"
            @click="form.role = 'admin'"
          >
            Admin
          </button>
        </div>

        <BaseInput
          v-model="form.email"
          type="email"
          label="Email"
          autocomplete="email"
          :required="true"
        />

        <BaseInput
          v-model="form.password"
          type="password"
          label="Password"
          autocomplete="current-password"
          :required="true"
        />

        <BaseButton type="submit" :loading="loading" class="w-full">
          Sign in
        </BaseButton>

      </form>
    </div>
  </div>
</template>