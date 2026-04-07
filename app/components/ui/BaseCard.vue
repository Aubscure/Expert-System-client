<script setup lang="ts">
defineProps<{
  padding?: 'sm' | 'md' | 'lg' | 'none'
  hover?:   boolean
}>()
</script>

<template>
  <div
    class="bg-white rounded-2xl border border-stone-200 transition-shadow"
    :class="{
      'p-4':  padding === 'sm',
      'p-6':  !padding || padding === 'md',
      'p-8':  padding === 'lg',
      'p-0':  padding === 'none',
      'hover:shadow-md cursor-pointer': hover,
    }"
  >
    <slot />
  </div>
</template>