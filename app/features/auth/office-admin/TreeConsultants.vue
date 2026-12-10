<template>
  <AppDialog :open="true" :title="'Consultants for ' + tree.name" :busy="saving" @update:open="(open: boolean) => { if (!open) emit('close') }">
    <template #body>
      <div class="space-y-5">
        <p v-if="assignedPending" role="status" class="text-sm text-[var(--portal-muted)]">Loading consultants…</p>
        <p v-else-if="assignedError" class="text-sm text-error" role="alert">{{ officeError(assignedError) }}</p>
        <p v-else-if="!assigned?.length" class="text-sm text-[var(--portal-muted)]">No consultants are assigned to this tree.</p>
        <ul v-else class="divide-y divide-[var(--portal-border)] rounded-xl border border-[var(--portal-border)]">
          <li v-for="person in assigned" :key="person.id" class="flex min-w-0 items-center justify-between gap-3 p-3">
            <div class="min-w-0">
              <p class="text-sm font-semibold">{{ person.firstName }} {{ person.lastName }}</p>
              <p class="break-all text-xs text-[var(--portal-muted)]">{{ person.email }}</p>
            </div>
            <UButton size="sm" variant="ghost" color="neutral" :disabled="saving" :aria-label="'Remove ' + person.email"
              @click="updateAssignment(person.id, 'DELETE')">Remove</UButton>
          </li>
        </ul>
        <form class="space-y-3" @submit.prevent="assign">
          <UFormField label="Consultant">
            <USelectMenu v-model="selected" v-model:search-term="search" :items="options" value-key="value"
              ignore-filter :loading="optionsPending" placeholder="Find a consultant" class="w-full" />
          </UFormField>
          <p v-if="optionsError || actionError" role="alert" class="text-sm text-error">{{ actionError || officeError(optionsError) }}</p>
          <UButton type="submit" class="dialog-primary" :disabled="!selected || assignedPending || !!assignedError"
            :loading="saving">Assign consultant</UButton>
        </form>
      </div>
    </template>
    <template #footer>
      <UButton color="neutral" variant="ghost" :disabled="saving" @click="emit('close')">Done</UButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query'
import { officeError } from './manage'

interface Consultant { id: string; firstName: string; lastName: string; email: string }
const props = defineProps<{ tree: { id: string; name: string } }>()
const emit = defineEmits<{ close: [] }>()
const endpoint = '/api/office-admin/trees/' + props.tree.id + '/consultants'
const selected = ref<string>()
const search = ref('')
const saving = ref(false)
const actionError = ref('')

const { data: assigned, isPending: assignedPending, error: assignedError, refetch: reload } = useQuery({
  queryKey: ['tree-consultants', props.tree.id],
  queryFn: () => $fetch<Consultant[]>(endpoint),
})
const { data: consultants, isFetching: optionsPending, error: optionsError } = useQuery({
  queryKey: computed(() => ['consultants', search.value.trim()] as const),
  queryFn: ({ queryKey: [, search], signal }) => $fetch<Consultant[]>('/api/office-admin/consultants', { signal, query: { search } }),
})
const options = computed(() => (consultants.value ?? [])
  .filter(person => !assigned.value?.some(item => item.id === person.id))
  .map(person => ({ value: person.id, label: `${person.firstName} ${person.lastName} · ${person.email}` })))

async function updateAssignment(id: string, method: 'POST' | 'DELETE') {
  if (saving.value) return
  saving.value = true
  actionError.value = ''
  try {
    if (method === 'POST') {
      await $fetch(endpoint, { method, body: { consultantId: id } })
      selected.value = undefined
      search.value = ''
    } else await $fetch(endpoint + '/' + id, { method })
    await reload()
  } catch (failure) {
    actionError.value = officeError(failure)
  } finally {
    saving.value = false
  }
}

function assign() {
  if (selected.value) void updateAssignment(selected.value, 'POST')
}
</script>
