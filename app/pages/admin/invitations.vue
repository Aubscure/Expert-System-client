<script setup lang="ts">
import { adminRepository } from '~/repositories'
import type { Invitation } from '~/types/admin.types'

definePageMeta({ ssr: false, middleware: 'auth' })

const invitations   = ref<Invitation[]>([])
const loading       = ref(true)
const generating    = ref(false)
const error         = ref<string | null>(null)
const newUrl        = ref<string | null>(null)  // URL of just-created invitation
const copied        = ref(false)
const emailInput    = ref('')
const revokeTarget  = ref<number | null>(null)
const revoking      = ref(false)

onMounted(load)

async function load() {
  loading.value = true
  error.value   = null
  try {
    const res         = await adminRepository.getInvitations()
    invitations.value = res.data
  } catch {
    error.value = 'Failed to load invitations.'
  } finally {
    loading.value = false
  }
}

async function generate() {
  generating.value = true
  newUrl.value     = null
  error.value      = null
  try {
    const res         = await adminRepository.createInvitation(emailInput.value || undefined)
    newUrl.value      = res.registration_url
    emailInput.value  = ''
    // Prepend to list
    invitations.value = [res.invitation, ...invitations.value]
  } catch {
    error.value = 'Failed to generate invitation.'
  } finally {
    generating.value = false
  }
}

async function copyUrl() {
  if (!newUrl.value) return
  await navigator.clipboard.writeText(newUrl.value)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}

async function revoke(id: number) {
  revokeTarget.value = id
  revoking.value     = true
  try {
    await adminRepository.revokeInvitation(id)
    invitations.value = invitations.value.filter(i => i.id !== id)
  } catch {
    error.value = 'Failed to revoke invitation.'
  } finally {
    revoking.value     = false
    revokeTarget.value = null
  }
}

// Status badge variant mapping
function statusVariant(status: string): 'success' | 'default' | 'danger' {
  if (status === 'pending') return 'success'
  if (status === 'expired') return 'danger'
  return 'default'
}
</script>

<template>
  <AdminLayout>
    <div class="max-w-4xl">
      <div class="mb-8">
        <h1 class="font-display text-3xl text-stone-900">Invitations</h1>
        <p class="text-stone-500 mt-1">Generate time-limited registration links for experts</p>
      </div>

      <!-- Generate form -->
      <BaseCard class="mb-8">
        <h2 class="font-semibold text-stone-800 mb-4">Generate New Invitation</h2>
        <div class="flex gap-3">
          <BaseInput
            v-model="emailInput"
            type="email"
            placeholder="Pre-fill email (optional)"
            class="flex-1"
          />
          <BaseButton :loading="generating" @click="generate">
            Generate Link
          </BaseButton>
        </div>
        <p class="mt-2 text-xs text-stone-400">Links expire after 48 hours and can only be used once.</p>

        <!-- Newly generated URL -->
        <div v-if="newUrl" class="mt-4 rounded-xl bg-green-50 border border-green-200 p-4">
          <p class="text-xs font-semibold text-green-700 mb-2">Invitation link generated:</p>
          <div class="flex gap-2 items-start">
            <code class="flex-1 text-xs text-green-800 break-all font-mono bg-green-100 px-3 py-2 rounded-lg">
              {{ newUrl }}
            </code>
            <BaseButton variant="secondary" @click="copyUrl">
              {{ copied ? 'Copied!' : 'Copy' }}
            </BaseButton>
          </div>
        </div>
      </BaseCard>

      <BaseAlert v-if="error" type="error" :message="error" class="mb-4" />

      <!-- Invitations list -->
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="h-14 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <div v-else-if="!invitations.length" class="text-center py-12 text-stone-400">
        No invitations generated yet.
      </div>

      <div v-else class="space-y-3">
        <BaseCard v-for="inv in invitations" :key="inv.id" padding="sm">
          <div class="flex items-center gap-3">
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-stone-700 truncate">
                {{ inv.email ?? 'No email pre-filled' }}
              </p>
              <p class="text-xs text-stone-400 mt-0.5">
                Created {{ new Date(inv.created_at).toLocaleDateString() }}
                · Expires {{ new Date(inv.expires_at).toLocaleDateString() }}
              </p>
            </div>
            <BaseBadge :variant="statusVariant(inv.status)" dot class="shrink-0">
              {{ inv.status }}
            </BaseBadge>
            <BaseButton
              v-if="inv.status === 'pending'"
              variant="ghost"
              :loading="revoking && revokeTarget === inv.id"
              class="shrink-0"
              @click="revoke(inv.id)"
            >
              Revoke
            </BaseButton>
          </div>
        </BaseCard>
      </div>
    </div>
  </AdminLayout>
</template>