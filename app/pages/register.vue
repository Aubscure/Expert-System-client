<!-- Expert self-registration via admin-generated invitation link -->
<script setup lang="ts">
import { publicRepository } from '~/repositories'

definePageMeta({ ssr: false, middleware: 'guest' })

const route   = useRoute()
const token   = computed(() => route.query.token as string | undefined)

// Validate the token on mount before showing the form
const tokenValid    = ref<boolean | null>(null)  // null = loading
const prefillEmail  = ref<string>('')
const validating    = ref(true)
const submitError   = ref<string | null>(null)
const submitSuccess = ref(false)
const submitting    = ref(false)

const form = reactive({
  name:                  '',
  email:                 '',
  password:              '',
  password_confirmation: '',
})

onMounted(async () => {
  if (!token.value) {
    tokenValid.value = false
    validating.value = false
    return
  }

  try {
    const result = await publicRepository.validateInvitation(token.value)
    tokenValid.value = result.valid
    if (result.email) {
      prefillEmail.value = result.email
      form.email         = result.email
    }
  } catch {
    tokenValid.value = false
  } finally {
    validating.value = false
  }
})

async function handleRegister() {
  if (!token.value) return

  submitting.value  = true
  submitError.value = null

  try {
    await publicRepository.registerExpert({
      token:                 token.value,
      name:                  form.name,
      email:                 form.email,
      password:              form.password,
      password_confirmation: form.password_confirmation,
    })
    submitSuccess.value = true;
    // Redirect to login after short delay
    setTimeout(() => navigateTo('/login'), 2000)
  } catch (err: any) {
    const errors = err?.data?.errors
    // Surface first validation error if available
    if (errors) {
      const firstField = Object.values(errors)[0] as string[]
      submitError.value = firstField[0] ?? 'Validation failed.'
    } else {
      const message = err?.data?.message
      submitError.value = typeof message === 'string' ? message : 'Registration failed. Please try again.'
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-stone-50 px-4">
    <div class="w-full max-w-sm">
      <div class="mb-8 text-center">
        <h1 class="font-display text-4xl text-stone-900">MindCheck</h1>
        <p class="mt-2 text-sm text-stone-500">Expert Registration</p>
      </div>

      <!-- Loading token validation -->
      <div v-if="validating" class="text-center text-sm text-stone-400 py-8">
        Validating your invitation...
      </div>

      <!-- Invalid token -->
      <BaseAlert
        v-else-if="!tokenValid"
        type="error"
        message="This invitation link is invalid or has expired. Please contact your administrator."
      />

      <!-- Success -->
      <BaseAlert
        v-else-if="submitSuccess"
        type="success"
        message="Registration successful! Redirecting you to the login page..."
      />

      <!-- Registration form -->
      <form v-else class="space-y-4" @submit.prevent="handleRegister">
        <BaseAlert v-if="submitError" type="error" :message="submitError" />

        <BaseInput v-model="form.name"     label="Full Name"        type="text"     autocomplete="name"            :required="true" />
        <BaseInput v-model="form.email"    label="Email"            type="email"    autocomplete="email"           :required="true" :disabled="!!prefillEmail" />
        <BaseInput v-model="form.password" label="Password"         type="password" autocomplete="new-password"    :required="true" placeholder="Minimum 12 characters" />
        <BaseInput v-model="form.password_confirmation" label="Confirm Password" type="password" autocomplete="new-password" :required="true" />

        <BaseButton type="submit" :loading="submitting" class="w-full">
          Create Account
        </BaseButton>

        <p class="text-center text-xs text-stone-400">
          Already have an account?
          <NuxtLink to="/login" class="underline hover:text-stone-700">Sign in</NuxtLink>
        </p>
      </form>
    </div>
  </div>
</template>