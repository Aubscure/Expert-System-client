<script setup lang="ts">
defineProps<{
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  dot?:     boolean
}>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
    :class="{
      'bg-stone-100 text-stone-700':   !variant || variant === 'default',
      'bg-green-100 text-green-700':   variant === 'success',
      'bg-yellow-100 text-yellow-700': variant === 'warning',
      'bg-red-100 text-red-700':       variant === 'danger',
      'bg-blue-100 text-blue-700':     variant === 'info',
    }"
  >
    <span
      v-if="dot"
      class="h-1.5 w-1.5 rounded-full"
      :class="{
        'bg-stone-500':   !variant || variant === 'default',
        'bg-green-500':   variant === 'success',
        'bg-yellow-500':  variant === 'warning',
        'bg-red-500':     variant === 'danger',
        'bg-blue-500':    variant === 'info',
      }"
    />
    <slot />
  </span>
</template>