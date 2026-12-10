<template>
  <section class="space-y-5">
    <div>
      <h2 class="text-xl font-bold">System issues</h2>
      <p class="mt-1 text-sm text-[var(--portal-muted)]">Review bug reports, API failures and browser errors.</p>
    </div>
    <div class="flex flex-wrap gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4">
      <UInput v-model="search" icon="i-lucide-search" aria-label="Search issues" placeholder="Search issues…" class="w-full sm:flex-1" />
      <USelect v-model="severity" :items="[{ label: 'All severities', value: '' }, ...severities]"
        aria-label="Filter by severity" class="w-full sm:w-auto" />
      <USelect v-model="source" :items="[{ label: 'All sources', value: '' }, ...sourceOptions]"
        aria-label="Filter by source" class="w-full sm:w-auto" />
      <USelect v-model="resolved" :items="statusOptions" aria-label="Filter by status" class="w-full sm:w-auto" />
    </div>
    <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
    <div v-else class="overflow-x-auto rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)]">
      <table class="w-full min-w-[42rem] text-left text-sm">
        <thead class="bg-[var(--portal-hover)] text-[var(--portal-muted)]">
          <tr>
            <th class="p-3">Issue</th><th class="p-3">Source</th><th class="p-3">Severity</th>
            <th class="p-3">Status</th><th class="p-3">Reported</th><th class="p-3"><span class="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--portal-border)]">
          <tr v-if="pending"><td colspan="6" class="p-4 text-[var(--portal-muted)]" role="status">Loading issues…</td></tr>
          <tr v-else-if="!result.items.length"><td colspan="6" class="p-4 text-[var(--portal-muted)]">No system issues found.</td></tr>
          <tr v-for="issue in result.items" v-else :key="issue.id">
            <td class="max-w-xs wrap-anywhere p-3 font-semibold">{{ issue.title }}</td>
            <td class="whitespace-nowrap p-3">{{ sourceLabels[issue.source] }}</td>
            <td class="p-3">
              <UBadge variant="soft" :color="issue.severity === 'Critical' ? 'error' : issue.severity === 'High' ? 'primary' : 'neutral'">
                {{ severities.find(item => item.value === issue.severity)?.label ?? issue.severity }}
              </UBadge>
            </td>
            <td class="p-3">{{ issue.resolvedAt ? 'Resolved' : 'Open' }}</td>
            <td class="whitespace-nowrap p-3 text-[var(--portal-muted)]">{{ formatDate(issue.createdAt) }}</td>
            <td class="p-3 text-right">
              <UButton size="sm" variant="outline" color="neutral" :aria-label="'Review ' + issue.title" @click="review(issue)">Review</UButton>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <UPagination v-if="result.total > take" v-model:page="page" :total="result.total" :items-per-page="take" />

    <AppDialog v-model:open="open" title="Review system issue" :busy="saving" size="large">
      <template #body>
        <div v-if="editing" class="space-y-4">
          <div>
            <h3 class="wrap-anywhere font-semibold">{{ editing.title }}</h3>
            <p class="text-sm text-[var(--portal-muted)]">{{ sourceLabels[editing.source] }} · {{ formatDate(editing.createdAt) }}</p>
          </div>
          <p class="wrap-anywhere whitespace-pre-wrap rounded-lg bg-[var(--portal-hover)] p-3 text-sm">{{ editing.details }}</p>
          <dl v-if="editing.route || editing.traceId || editing.statusCode" class="space-y-1 text-xs text-[var(--portal-muted)]">
            <div v-if="editing.route"><dt class="inline font-semibold">Route </dt><dd class="inline wrap-anywhere">{{ editing.route }}</dd></div>
            <div v-if="editing.statusCode"><dt class="inline font-semibold">HTTP status </dt><dd class="inline">{{ editing.statusCode }}</dd></div>
            <div v-if="editing.traceId"><dt class="inline font-semibold">Trace ID </dt><dd class="inline wrap-anywhere">{{ editing.traceId }}</dd></div>
          </dl>
          <form :id="formId" class="space-y-3" @submit.prevent="save">
            <UFormField label="Severity">
              <USelect v-model="draftSeverity" :items="editSeverities" class="w-full sm:w-52" />
            </UFormField>
            <UCheckbox v-model="draftResolved" label="Mark resolved" />
            <p v-if="formError" class="text-sm text-error" role="alert">{{ formError }}</p>
          </form>
        </div>
      </template>
      <template #footer>
        <UButton variant="ghost" color="neutral" :disabled="saving" @click="open = false">Cancel</UButton>
        <UButton type="submit" :form="formId" class="dialog-primary" :loading="saving">Save issue</UButton>
      </template>
    </AppDialog>
  </section>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
import { officeError, useOfficeList } from './manage'

type Severity = 'Low' | 'Medium' | 'High' | 'Critical'
type Source = 'BugReport' | 'Api' | 'Browser'
interface Issue {
  id: string
  title: string
  details: string
  source: Source
  severity: Severity
  route: string | null
  traceId: string | null
  statusCode: number | null
  createdAt: string
  resolvedAt: string | null
}

const sourceLabels = { BugReport: 'Bug report', Api: 'API error', Browser: 'Browser error' } satisfies Record<Source, string>
const sourceOptions = Object.entries(sourceLabels).map(([value, label]) => ({ value, label }))
const statusOptions = [{ label: 'All statuses', value: '' }, { label: 'Open', value: 'false' }, { label: 'Resolved', value: 'true' }]
const severities = useLookupOptions<Severity>('system-severities', ['Low', 'Medium', 'High', 'Critical'])
const endpoint = '/api/office-admin/system/issues'
const severity = ref('')
const source = ref('')
const resolved = ref('')
const { result, search, page, take, pending, error, reload } = useOfficeList<Issue>(
  () => endpoint,
  () => ({ severity: severity.value || undefined, source: source.value || undefined, resolved: resolved.value || undefined }),
)
const formId = useId()
const open = ref(false)
const editing = ref<Issue>()
const draftSeverity = ref<Severity>('Medium')
const draftResolved = ref(false)
const saving = ref(false)
const formError = ref('')

const editSeverities = computed(() => severities.value.some(item => item.value === draftSeverity.value)
  ? severities.value : [...severities.value, { label: draftSeverity.value, value: draftSeverity.value }])
const dateFormat = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
function formatDate(value: string) {
  const date = new Date(value.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(value) ? value : value + 'Z')
  return dateFormat.format(date)
}

function review(issue: Issue) {
  editing.value = issue
  draftSeverity.value = issue.severity
  draftResolved.value = !!issue.resolvedAt
  formError.value = ''
  open.value = true
}

async function save() {
  if (!editing.value || saving.value) return
  saving.value = true
  formError.value = ''
  try {
    await $fetch(endpoint + '/' + editing.value.id, {
      method: 'PUT', body: { severity: draftSeverity.value, isResolved: draftResolved.value },
    })
    open.value = false
    await reload()
  } catch (failure) {
    formError.value = officeError(failure)
  } finally {
    saving.value = false
  }
}
</script>
