<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold">User accounts</h2>
        <p class="mt-1 text-sm text-[var(--portal-muted)]">{{ canManageAccounts ? 'Create accounts, update profiles and manage access.' : 'Find an account to open a support session.' }}</p>
      </div>
      <UButton v-if="canManageAccounts" icon="i-lucide-user-plus" class="rounded-full" @click="openEditor()">Create account</UButton>
    </div>

    <p v-if="setupEmail" role="status" class="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4 text-sm">
      Account created for {{ setupEmail }}. Share the password setup link so they can verify their email and choose a password.
      <UButton size="sm" color="neutral" variant="outline" @click="copySetupLink">{{ copied ? 'Copied' : 'Copy setup link' }}</UButton>
      <NuxtLink :to="setupPath" class="underline">Open setup page</NuxtLink>
    </p>

    <UInput v-model="search" icon="i-lucide-search" aria-label="Search accounts" placeholder="Search name or email" class="w-full sm:max-w-xs" />
    <p v-if="error || actionError" role="alert" class="text-sm text-red-700">{{ error || actionError }}</p>

    <div class="overflow-x-auto rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)]">
      <table class="w-full min-w-[38rem] text-left text-sm">
        <thead class="bg-[var(--portal-hover)] text-[var(--portal-muted)]">
          <tr><th class="p-3">Account</th><th class="p-3">Status</th><th class="p-3">Office roles</th><th class="p-3"><span class="sr-only">Actions</span></th></tr>
        </thead>
        <tbody class="divide-y divide-[var(--portal-border)]">
          <tr v-if="pending && !result.items.length"><td colspan="4" class="p-4" role="status">Loading accounts…</td></tr>
          <tr v-else-if="!result.items.length"><td colspan="4" class="p-4 text-[var(--portal-muted)]">No accounts found.</td></tr>
          <tr v-for="account in result.items" :key="account.id">
            <td class="p-3">
              <p class="font-semibold">{{ account.firstName }} {{ account.lastName }}</p>
              <p class="text-xs text-[var(--portal-muted)]">{{ account.email }}</p>
            </td>
            <td class="p-3"><UBadge :color="account.isDisabled ? 'error' : 'neutral'" variant="soft">{{ status(account) }}</UBadge></td>
            <td class="p-3">{{ account.roles.map(role => role.name).join(', ') || 'Family account' }}</td>
            <td class="p-3">
              <div class="flex flex-wrap justify-end gap-2">
                <UButton v-if="canEdit(account)" size="sm" variant="outline" color="neutral"
                  :aria-label="'Edit ' + account.email" @click="openEditor(account)">Edit</UButton>
                <UButton v-if="isSuperAdmin && account.email && !account.emailConfirmed" size="sm" variant="outline" color="neutral"
                  :aria-label="'Verify email for ' + account.email" @click="confirmVerification(account)">Verify email</UButton>
                <UButton v-if="canEdit(account) && canChangeAccess(account)" size="sm" variant="ghost" color="neutral"
                  @click="stateTarget = account">{{ account.isDisabled ? 'Reactivate' : 'Suspend' }}</UButton>
                <UButton v-if="canEdit(account) && account.officeSetupPending" size="sm" variant="ghost" color="neutral"
                  @click="showSetupLink(account.email)">Setup link</UButton>
                <UButton v-if="canImpersonate && account.id !== viewerId" size="sm" variant="soft" color="primary"
                  :aria-label="'Impersonate ' + account.email" @click="confirmImpersonation(account)">Impersonate</UButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <UPagination v-if="result.total > take" v-model:page="page" :total="result.total" :items-per-page="take" />

    <AppDialog v-model:open="editorOpen" :title="editing ? 'Edit account' : 'Create account'" :busy="saving">
      <template #body>
        <form :id="formId" class="space-y-4" @submit.prevent="saveProfile">
          <div class="grid gap-3 sm:grid-cols-2">
            <UFormField label="First name" required><UInput v-model="draft.firstName" class="w-full" maxlength="100" required /></UFormField>
            <UFormField label="Last name" required><UInput v-model="draft.lastName" class="w-full" maxlength="100" required /></UFormField>
          </div>
          <UFormField label="Email address" required>
            <UInput v-model="draft.email" type="email" class="w-full" :readonly="!!editing" maxlength="256" required />
          </UFormField>
          <UFormField label="Phone number">
            <UInput v-model="draft.phoneNumber" type="tel" class="w-full" maxlength="50" />
          </UFormField>
          <UFormField v-if="editing && isSuperAdmin && canChangeAccess(editing)" label="Office roles">
            <USelectMenu v-model="roleIds" :items="roleOptions" value-key="value" multiple class="w-full"
              placeholder="Choose roles" :loading="rolesPending" :disabled="rolesPending || !rolesLoaded" />
          </UFormField>
          <p v-if="editorError" role="alert" class="text-sm text-red-700">{{ editorError }}</p>
        </form>
      </template>
      <template #footer>
        <UButton color="neutral" variant="ghost" :disabled="saving" @click="editorOpen = false">Cancel</UButton>
        <UButton type="submit" :form="formId" class="dialog-primary" :loading="saving">{{ editing ? 'Save account' : 'Create account' }}</UButton>
      </template>
    </AppDialog>

    <AppDialog :open="!!stateTarget" size="small" :title="stateTarget?.isDisabled ? 'Reactivate account?' : 'Suspend account?'"
      :busy="changingState" @update:open="$event || (stateTarget = null)">
      <template #body>
        <p class="text-sm">{{ stateTarget?.isDisabled
          ? `${stateTarget.email} will be able to sign in again.`
          : `${stateTarget?.email} will lose sign-in access. Their family records will be kept.` }}</p>
        <p v-if="actionError" role="alert" class="mt-3 text-sm text-red-700">{{ actionError }}</p>
      </template>
      <template #footer>
        <UButton color="neutral" variant="ghost" :disabled="changingState" @click="stateTarget = null">Cancel</UButton>
        <UButton class="dialog-primary" :loading="changingState" @click="changeState">{{ stateTarget?.isDisabled ? 'Reactivate' : 'Suspend' }}</UButton>
      </template>
    </AppDialog>

    <AppDialog :open="!!verificationTarget" title="Verify email?" size="small" :busy="verifying"
      @update:open="$event || (verificationTarget = null)">
      <template #body>
        <p v-if="verificationTarget" class="text-sm">
          Confirm that <strong class="wrap-anywhere">{{ verificationTarget.email }}</strong> belongs to
          {{ verificationTarget.firstName }} {{ verificationTarget.lastName }}.
        </p>
        <p v-if="verificationError" role="alert" class="mt-3 text-sm text-error">{{ verificationError }}</p>
      </template>
      <template #footer>
        <UButton color="neutral" variant="ghost" :disabled="verifying" @click="verificationTarget = null">Cancel</UButton>
        <UButton class="dialog-primary" :loading="verifying" @click="verifyEmail">Verify email</UButton>
      </template>
    </AppDialog>

    <AppDialog :open="!!impersonationTarget" title="Impersonate account" :busy="startingSession"
      @update:open="(value: boolean) => { if (!value) impersonationTarget = null }">
      <template #body>
        <div v-if="impersonationTarget" class="space-y-3 text-sm text-[var(--portal-muted)]">
          <p>
            Open the portal as <strong class="text-[var(--portal-ink)]">{{ impersonationTarget.firstName }} {{ impersonationTarget.lastName }}</strong>
            <span class="block wrap-anywhere">{{ impersonationTarget.email }}</span>
          </p>
          <p>The session lasts up to 30 minutes. Office Admin records your activity during the session.</p>
          <p v-if="impersonationTarget.isDisabled || !impersonationTarget.emailConfirmed">
            This account opens with read-only access.
          </p>
          <p v-if="impersonationError" role="alert" class="text-error">{{ impersonationError }}</p>
        </div>
      </template>
      <template #footer>
        <UButton color="neutral" variant="ghost" :disabled="startingSession" @click="impersonationTarget = null">Cancel</UButton>
        <UButton class="dialog-primary" :loading="startingSession" @click="impersonate">Start impersonation</UButton>
      </template>
    </AppDialog>
  </section>
</template>

<script setup lang="ts">
import { officeError, useOfficeList, type OfficeRoleCatalog } from './manage'
import { startImpersonation } from './impersonation'

interface Account {
  id: string
  firstName: string
  lastName: string
  email: string
  phoneNumber: string | null
  emailConfirmed: boolean
  isDisabled: boolean
  officeSetupPending: boolean
  roles: { id: string; name: string }[]
}
const props = defineProps<{ viewerId: string; isSuperAdmin: boolean; canManageAccounts: boolean; canImpersonate: boolean }>()
const endpoint = '/api/office-admin/accounts'
const { result, search, page, take, pending, error, reload } = useOfficeList<Account>(() => endpoint)
const toast = useToast()
const formId = useId()
const editorOpen = ref(false)
const editing = ref<Account>()
const saving = ref(false)
const editorError = ref('')
const actionError = ref('')
const draft = reactive({ firstName: '', lastName: '', email: '', phoneNumber: '' })
const roleIds = ref<string[]>([])
const roleOptions = ref<{ label: string; value: string }[]>([])
const rolesPending = ref(false)
const rolesLoaded = ref(false)
const stateTarget = ref<Account | null>(null)
const changingState = ref(false)
const verificationTarget = ref<Account | null>(null)
const verifying = ref(false)
const verificationError = ref('')
const impersonationTarget = ref<Account | null>(null)
const startingSession = ref(false)
const impersonationError = ref('')
const setupEmail = ref('')
const copied = ref(false)
const setupPath = computed(() => '/auth/forgot-password?setup=1&email=' + encodeURIComponent(setupEmail.value))
const canChangeAccess = (account: Account) => account.id !== props.viewerId && !account.roles.some(role => role.name === 'SuperAdmin')
const canEdit = (account: Account) => props.canManageAccounts && (props.isSuperAdmin || !account.roles.length)
const status = (account: Account) => account.isDisabled ? 'Suspended' : account.emailConfirmed ? 'Active' : 'Awaiting verification'

function confirmVerification(account: Account) {
  verificationError.value = ''
  verificationTarget.value = account
}

async function verifyEmail() {
  const target = verificationTarget.value
  if (!target || verifying.value) return
  verifying.value = true
  verificationError.value = ''
  try {
    await $fetch(`${endpoint}/${target.id}/verify-email`, { method: 'POST', body: { email: target.email } })
    verificationTarget.value = null
    toast.add({ title: 'Email verified', description: target.email, color: 'primary' })
    await reload()
  } catch (failure) {
    verificationError.value = officeError(failure)
  } finally {
    verifying.value = false
  }
}

function confirmImpersonation(account: Account) {
  impersonationError.value = ''
  impersonationTarget.value = account
}

async function impersonate() {
  if (!impersonationTarget.value || startingSession.value) return
  startingSession.value = true
  impersonationError.value = ''
  try {
    await startImpersonation(impersonationTarget.value.id)
  } catch (failure) {
    impersonationError.value = officeError(failure)
    startingSession.value = false
  }
}

function showSetupLink(email: string) {
  setupEmail.value = email
  copied.value = false
}
async function copySetupLink() {
  try {
    await navigator.clipboard.writeText(new URL(setupPath.value, window.location.origin).href)
    copied.value = true
  } catch {
    actionError.value = 'Open the setup page to copy its address.'
  }
}

async function openEditor(account?: Account) {
  editing.value = account
  editorError.value = ''
  Object.assign(draft, {
    firstName: account?.firstName ?? '', lastName: account?.lastName ?? '',
    email: account?.email ?? '', phoneNumber: account?.phoneNumber ?? '',
  })
  roleIds.value = account?.roles.map(role => role.id) ?? []
  editorOpen.value = true
  if (!account || !props.isSuperAdmin || !canChangeAccess(account)) return
  rolesPending.value = true
  rolesLoaded.value = false
  try {
    const catalog = await $fetch<OfficeRoleCatalog>('/api/office-admin/roles')
    roleOptions.value = catalog.roles.filter(role => role.isAssignable ?? !role.isSystem)
      .map(role => ({ label: role.name, value: role.id }))
    rolesLoaded.value = true
  } catch (failure) {
    editorError.value = officeError(failure)
  } finally {
    rolesPending.value = false
  }
}

async function saveProfile() {
  if (saving.value) return
  saving.value = true
  editorError.value = ''
  let profileSaved = false
  try {
    if (editing.value) {
      await $fetch(`${endpoint}/${editing.value.id}`, { method: 'PUT', body: draft })
      profileSaved = true
      const oldRoles = editing.value.roles.map(role => role.id)
      const changed = oldRoles.length !== roleIds.value.length || oldRoles.some(id => !roleIds.value.includes(id))
      if (changed && rolesLoaded.value && props.isSuperAdmin && canChangeAccess(editing.value))
        await $fetch(`${endpoint}/${editing.value.id}/roles`, { method: 'PUT', body: { roleIds: roleIds.value } })
    } else {
      await $fetch(endpoint, { method: 'POST', body: draft })
      showSetupLink(draft.email.trim().toLowerCase())
    }
    editorOpen.value = false
    await reload()
  } catch (failure) {
    editorError.value = (profileSaved ? 'Profile saved. ' : '') + officeError(failure)
  } finally {
    saving.value = false
  }
}

async function changeState() {
  if (!stateTarget.value || changingState.value) return
  changingState.value = true
  actionError.value = ''
  try {
    const target = stateTarget.value
    await $fetch(`${endpoint}/${target.id}/state`, { method: 'PUT', body: { isDisabled: !target.isDisabled } })
    stateTarget.value = null
    await reload()
  } catch (failure) {
    actionError.value = officeError(failure)
  } finally {
    changingState.value = false
  }
}
</script>
