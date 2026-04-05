<!-- app/components/ui/BaseInput.vue -->
<script setup lang="ts">
defineProps<{
  modelValue:    string
  label?:        string
  type?:         string
  placeholder?:  string
  autocomplete?: string
  required?:     boolean
  disabled?:     boolean
}>()

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" class="text-sm font-medium text-stone-700">
      {{ label }}
      <span v-if="required" class="text-red-500 ml-0.5">*</span>
    </label>
    <input
      :type="type ?? 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :disabled="disabled"
      class="rounded-xl border-2 border-stone-200 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-300 transition-colors focus:border-stone-900 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>