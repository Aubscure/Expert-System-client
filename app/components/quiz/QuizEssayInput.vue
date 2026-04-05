<!-- app/components/quiz/QuizEssayInput.vue -->
<!-- Presentational — v-model for the essay text, emits submit or skip -->
<script setup lang="ts">
const props = defineProps<{
  prompt:      string | null
  loading:     boolean
  modelValue:  string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: []
  skip:   []
}>()

const charCount = computed(() => props.modelValue.length)
const MAX_CHARS = 2000
</script>

<template>
  <div class="animate-fade-in">
    <div class="mb-6">
      <p class="text-xs uppercase tracking-widest text-stone-400 mb-2">Optional</p>
      <p class="font-display text-2xl text-stone-900 leading-snug">
        {{ prompt ?? 'Is there anything else you would like to share about how you have been feeling?' }}
      </p>
    </div>

    <textarea
      :value="modelValue"
      :maxlength="MAX_CHARS"
      rows="6"
      placeholder="Share as little or as much as you like. This is optional."
      class="w-full resize-none rounded-2xl border-2 border-stone-200 px-5 py-4 text-sm text-stone-700 placeholder-stone-300 transition-colors focus:border-stone-900 focus:outline-none"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <p class="mt-1 text-right text-xs text-stone-400">{{ charCount }} / {{ MAX_CHARS }}</p>

    <div class="mt-8 flex gap-3">
      <BaseButton :loading="loading" @click="emit('submit')">
        Submit & See Results
      </BaseButton>
      <BaseButton variant="ghost" :disabled="loading" @click="emit('skip')">
        Skip & See Results
      </BaseButton>
    </div>

    <p class="mt-6 text-xs text-stone-400 leading-relaxed">
      Your response is used only to generate a supportive AI narrative in your results.
      It is not stored after processing.
    </p>
  </div>
</template>