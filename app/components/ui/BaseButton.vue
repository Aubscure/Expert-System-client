<!-- app/components/ui/BaseButton.vue -->
<script setup lang="ts">
defineProps<{
  type?:     'button' | 'submit' | 'reset'
  loading?:  boolean
  disabled?: boolean
  variant?:  'primary' | 'secondary' | 'danger' | 'ghost'
}>()
</script>

<template>
  <button
    :type="type ?? 'button'"
    :disabled="disabled || loading"
    class="relative inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
    :class="{
      'bg-stone-900 text-white hover:bg-stone-700 focus-visible:ring-stone-900':              !variant || variant === 'primary',
      'border border-stone-200 text-stone-700 hover:bg-stone-100 focus-visible:ring-stone-400': variant === 'secondary',
      'bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600':                    variant === 'danger',
      'text-stone-500 hover:text-stone-800 hover:bg-stone-100 focus-visible:ring-stone-400':  variant === 'ghost',
    }"
  >
    <span v-if="loading" class="absolute inset-0 flex items-center justify-center">
      <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
    </span>
    <span :class="{ invisible: loading }"><slot /></span>
  </button>
</template>