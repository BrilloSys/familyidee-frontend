<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold">Roles and permissions</h2>
        <p class="mt-1 text-sm text-[var(--portal-muted)]">
          Set what staff can do with each role, then assign roles in
          <NuxtLink :to="{ query: { section: 'users' } }" class="font-semibold text-[var(--portal-accent)] underline underline-offset-2">User accounts</NuxtLink>.
        </p>
      </div>
      <UButton icon="i-lucide-plus" class="rounded-full" :disabled="!catalog" @click="edit()">Create role</UButton>
    </div>
    <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <p v-else-if="pending" role="status" class="text-sm text-[var(--portal-muted)]">Loading roles…</p>
    <div v-else class="grid items-start gap-5 xl:grid-cols-2">
      <section aria-label="Roles" class="space-y-3">
        <h3 class="font-semibold">Roles</h3>
        <article v-for="role in catalog?.roles" :key="role.id"
          class="space-y-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)] p-5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="font-semibold">{{ role.name }}</h4>
            <UBadge v-if="role.isSystem" color="neutral" variant="soft">System role</UBadge>
            <UButton v-else size="sm" variant="outline" color="neutral" @click="edit(role)">Edit role</UButton>
          </div>
          <ul class="flex flex-wrap gap-2">
            <li v-for="key in role.permissions" :key="key">
              <UBadge variant="soft" color="primary">{{ permissionLabel(key) }}</UBadge>
            </li>
          </ul>
        </article>
      </section>
      <section aria-label="Permissions" class="space-y-3">
        <h3 class="font-semibold">Permissions</h3>
        <dl class="divide-y divide-[var(--portal-border)] rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)] px-5 text-sm">
          <div v-for="permission in catalog?.permissions" :key="permission.key" class="py-3">
            <dt class="font-semibold">{{ permission.label }}</dt>
            <dd class="mt-0.5 text-[var(--portal-muted)]">
              {{ permission.description }} <span v-if="!permission.assignable">Reserved for Super Admins.</span>
            </dd>
          </div>
        </dl>
      </section>
    </div>

    <AppDialog v-model:open="open" :title="editing ? 'Edit role' : 'Create role'" :busy="busy">
      <template #body>
        <form :id="formId" class="space-y-5" @submit.prevent="save">
          <UFormField label="Role name" required><UInput v-model="name" required maxlength="80" class="w-full" /></UFormField>
          <fieldset class="grid gap-3 sm:grid-cols-2">
            <legend class="mb-2 text-sm font-semibold">Office permissions</legend>
            <UCheckbox v-for="permission in assignable" :key="permission.key"
              :label="permission.label" :description="permission.description"
              :model-value="permissions.includes(permission.key)" @update:model-value="setPermission(permission.key, $event === true)" />
          </fieldset>
          <p v-if="formError" role="alert" class="text-sm text-red-700">{{ formError }}</p>
        </form>
        <div v-if="confirmDelete" class="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-[var(--portal-border)] p-3 text-sm">
          <p>Delete {{ editing?.name }} and revoke its permissions from assigned accounts?</p>
          <UButton color="error" :loading="busy" @click="remove">Delete role</UButton>
        </div>
      </template>
      <template #footer>
        <UButton v-if="editing && !confirmDelete" color="error" variant="ghost" class="mr-auto" @click="confirmDelete = true">Delete role</UButton>
        <UButton color="neutral" variant="ghost" :disabled="busy" @click="open = false">Cancel</UButton>
        <UButton type="submit" :form="formId" class="dialog-primary" :loading="busy" :disabled="!permissions.length">Save role</UButton>
      </template>
    </AppDialog>
  </section>
</template>

<script setup lang="ts">
import { officeError, type OfficeRole, type OfficeRoleCatalog } from './manage'

const endpoint = '/api/office-admin/roles'
const catalog = ref<OfficeRoleCatalog>()
const pending = ref(true)
const error = ref('')
const open = ref(false)
const editing = ref<OfficeRole>()
const formId = useId()
const name = ref('')
const permissions = ref<string[]>([])
const busy = ref(false)
const confirmDelete = ref(false)
const formError = ref('')
const assignable = computed(() => catalog.value?.permissions.filter(item => item.assignable) ?? [])
const permissionLabel = (key: string) => catalog.value?.permissions.find(item => item.key === key)?.label ?? key

async function load() {
  pending.value = true
  error.value = ''
  try { catalog.value = await $fetch<OfficeRoleCatalog>(endpoint) }
  catch (failure) { error.value = officeError(failure) }
  finally { pending.value = false }
}

function edit(role?: OfficeRole) {
  editing.value = role
  name.value = role?.name ?? ''
  permissions.value = [...(role?.permissions ?? [])]
  confirmDelete.value = false
  formError.value = ''
  open.value = true
}

function setPermission(key: string, checked: boolean) {
  permissions.value = checked ? [...permissions.value, key] : permissions.value.filter(value => value !== key)
}

async function save() {
  if (busy.value) return
  busy.value = true
  formError.value = ''
  try {
    await $fetch(editing.value ? `${endpoint}/${editing.value.id}` : endpoint, {
      method: editing.value ? 'PUT' : 'POST',
      body: { name: name.value, permissions: permissions.value },
    })
    open.value = false
    await load()
  } catch (failure) { formError.value = officeError(failure) }
  finally { busy.value = false }
}

async function remove() {
  if (!editing.value || busy.value) return
  busy.value = true
  formError.value = ''
  try {
    await $fetch(`${endpoint}/${editing.value.id}`, { method: 'DELETE' })
    open.value = false
    await load()
  } catch (failure) { formError.value = officeError(failure) }
  finally { busy.value = false }
}

onMounted(load)
</script>
