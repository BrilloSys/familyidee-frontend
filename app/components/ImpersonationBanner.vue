<template>
  <section v-if="session" ref="banner" aria-label="Impersonation session"
    class="sticky top-0 z-50 border-b border-[var(--portal-border)] bg-[var(--portal-active)] px-4 py-2.5 text-[var(--portal-ink)] sm:px-6">
    <div class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
      <div class="flex min-w-0 items-start gap-2.5">
        <Eye class="mt-0.5 size-5 shrink-0 text-[var(--portal-accent)]" aria-hidden="true" />
        <div class="min-w-0 text-sm">
          <p class="wrap-anywhere font-semibold">{{ expired ? 'Impersonation session expired' : 'Acting as ' + accountName }}</p>
          <p v-if="!expired" class="text-xs text-[var(--portal-muted)]">
            {{ session.readOnly ? 'Read-only access. ' : '' }}Session ends at {{ expiryTime }}.
          </p>
        </div>
      </div>
      <UButton variant="outline" color="neutral" :loading="ending" @click="endSession">
        {{ expired ? 'Sign in again' : 'End impersonation' }}
      </UButton>
    </div>
    <p v-if="error" role="alert" class="mt-2 text-sm text-error">{{ error }}</p>
  </section>
</template>

<script setup lang="ts">
import { Eye } from 'lucide-vue-next'
import { useOfficeAccess } from '~/composables/useOfficeAccess'
import { reloadPortalSession, stopImpersonation } from '~/features/auth/office-admin/impersonation'
import { officeError } from '~/features/auth/office-admin/manage'

const route = useRoute()
const inPortal = computed(() => route.meta.layout === 'dashboard' || route.meta.layout === 'onboarding')
const { data: access } = useOfficeAccess(inPortal)
const session = computed(() => access.value?.impersonation)
const accountName = computed(() => {
  const user = access.value?.user
  return [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'this account'
})
const expiry = computed(() => session.value ? new Date(session.value.expiresAt) : null)
const expiryTime = computed(() => expiry.value?.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))
const expired = ref(false)
const ending = ref(false)
const error = ref('')
const banner = ref<HTMLElement | null>(null)

watch(expiry, (date, _, onCleanup) => {
  expired.value = false
  if (!date) return
  const delay = date.getTime() - Date.now()
  if (delay <= 0) expired.value = true
  else {
    const timer = setTimeout(() => { expired.value = true }, delay)
    onCleanup(() => clearTimeout(timer))
  }
})

watch(banner, (element, _, onCleanup) => {
  if (!element) return
  const style = document.documentElement.style
  const resize = new ResizeObserver(() => style.setProperty('--impersonation-banner-height', element.offsetHeight + 'px'))
  resize.observe(element)
  onCleanup(() => {
    resize.disconnect()
    style.removeProperty('--impersonation-banner-height')
  })
})

async function endSession() {
  if (expired.value) {
    reloadPortalSession('/auth/login')
    return
  }
  ending.value = true
  error.value = ''
  try {
    await stopImpersonation()
  } catch (failure) {
    if ((failure as { statusCode?: number }).statusCode === 401) reloadPortalSession('/auth/login')
    else error.value = officeError(failure)
  } finally {
    ending.value = false
  }
}
</script>
