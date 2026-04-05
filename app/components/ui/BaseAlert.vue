<!-- app/components/ui/BaseAlert.vue -->
<script setup lang="ts">
defineProps<{
  type:    'error' | 'success' | 'warning' | 'info'
  message: string
}>()
</script>

<template>
  <div
    class="rounded-xl px-4 py-3 text-sm font-medium"
    :class="{
      'bg-red-50 text-red-700 border border-red-200':     type === 'error',
      'bg-green-50 text-green-700 border border-green-200': type === 'success',
      'bg-yellow-50 text-yellow-700 border border-yellow-200': type === 'warning',
      'bg-blue-50 text-blue-700 border border-blue-200':  type === 'info',
    }"
  >
    {{ message }}
  </div>
</template>