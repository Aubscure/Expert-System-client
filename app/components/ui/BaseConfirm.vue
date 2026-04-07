<!-- Reusable confirmation dialog -->
<script setup lang="ts">
defineProps<{
  modelValue: boolean
  title:      string
  message:    string
  confirmLabel?: string
  variant?:      'danger' | 'warning'
  loading?:      boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: []
}>()
</script>

<template>
  <BaseModal :model-value="modelValue" :title="title" size="sm" @update:model-value="emit('update:modelValue', $event)">
    <p class="text-sm text-stone-600 leading-relaxed">{{ message }}</p>

    <template #footer>
      <BaseButton variant="secondary" @click="emit('update:modelValue', false)">
        Cancel
      </BaseButton>
      <BaseButton :variant="variant === 'danger' ? 'danger' : 'primary'" :loading="loading" @click="emit('confirm')">
        {{ confirmLabel ?? 'Confirm' }}
      </BaseButton>
    </template>
  </BaseModal>
</template>