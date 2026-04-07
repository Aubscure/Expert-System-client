<script setup lang="ts">
import { useAuthStore }   from '~/stores/auth.store'
import { adminRepository } from '~/repositories'
import type { Expert }    from '~/types/admin.types'

definePageMeta({ ssr: false, middleware: 'auth' })

const experts       = ref<Expert[]>([])
const loading       = ref(true)
const error         = ref<string | null>(null)
const confirmTarget = ref<Expert | null>(null)
const deactivating  = ref(false)
const actionError   = ref<string | null>(null)

onMounted(async () => {
  await load()
})

async function load() {
  loading.value = true
  error.value   = null
  try {
    const res   = await adminRepository.getExperts()
    experts.value = res.data
  } catch {
    error.value = 'Failed to load experts.'
  } finally {
    loading.value = false
  }
}

async function confirmDeactivate() {
  if (!confirmTarget.value) return
  deactivating.value = true
  actionError.value  = null

  try {
    await adminRepository.deactivateExpert(confirmTarget.value.id)
    // Remove from local list — no full reload needed
    experts.value     = experts.value.filter(e => e.id !== confirmTarget.value!.id)
    confirmTarget.value = null
  } catch {
    actionError.value = 'Failed to deactivate expert. Please try again.'
  } finally {
    deactivating.value = false
  }
}
</script>

<template>
  <AdminLayout>
    <div class="max-w-4xl">
      <div class="mb-8 flex items-center justify-between">
        <div>
          <h1 class="font-display text-3xl text-stone-900">Experts</h1>
          <p class="text-stone-500 mt-1">Registered expert accounts</p>
        </div>
        <NuxtLink to="/admin/invitations">
          <BaseButton variant="secondary">+ Invite Expert</BaseButton>
        </NuxtLink>
      </div>

      <BaseAlert v-if="actionError" type="error" :message="actionError" class="mb-4" />

      <!-- Loading -->
      <div v-if="loading" class="space-y-3">
        <div v-for="i in 3" :key="i" class="h-16 rounded-2xl bg-stone-200 animate-pulse" />
      </div>

      <BaseAlert v-else-if="error" type="error" :message="error" />

      <div v-else-if="!experts.length" class="text-center py-16 text-stone-400">
        No experts registered yet.
      </div>

      <div v-else class="space-y-3">
        <BaseCard
          v-for="expert in experts"
          :key="expert.id"
          padding="md"
        >
          <div class="flex items-center gap-4">
            <div class="h-10 w-10 rounded-full bg-stone-200 flex items-center justify-center text-sm font-semibold text-stone-600 shrink-0">
              {{ expert.name.charAt(0).toUpperCase() }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-medium text-stone-800">{{ expert.name }}</p>
              <p class="text-sm text-stone-400">{{ expert.email }}</p>
            </div>
            <div class="flex items-center gap-3 shrink-0">
              <div class="text-right">
                <p class="text-sm font-medium text-stone-700">{{ expert.questionnaires_count }}</p>
                <p class="text-xs text-stone-400">questionnaires</p>
              </div>
              <BaseBadge :variant="expert.is_active ? 'success' : 'default'" dot>
                {{ expert.is_active ? 'Active' : 'Inactive' }}
              </BaseBadge>
              <BaseButton
                v-if="expert.is_active"
                variant="danger"
                @click="confirmTarget = expert"
              >
                Deactivate
              </BaseButton>
            </div>
          </div>
        </BaseCard>
      </div>
    </div>

    <!-- Confirmation modal -->
    <BaseConfirm
      :model-value="!!confirmTarget"
      title="Deactivate Expert"
      :message="`Are you sure you want to deactivate ${confirmTarget?.name}? Their active sessions will be revoked immediately and they will no longer be able to log in.`"
      confirm-label="Deactivate"
      variant="danger"
      :loading="deactivating"
      @update:model-value="confirmTarget = null"
      @confirm="confirmDeactivate"
    />
  </AdminLayout>
</template>