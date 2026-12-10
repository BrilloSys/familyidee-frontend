<template>
  <UButton icon="i-lucide-sheet" variant="outline" color="neutral" class="rounded-full" @click="open = true">Import Excel</UButton>

  <AppDialog v-model:open="open" title="Import family tree" size="large" :busy="busy"
    description="Upload a completed Excel template and review the data before creating the tree.">
    <template #body>
      <div class="space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4">
          <div>
            <p class="text-sm font-semibold">Family tree template</p>
            <p class="text-xs text-[var(--portal-muted)]">Includes tree details, people and an example family.</p>
          </div>
          <UButton :to="`${endpoint}/template`" external icon="i-lucide-download" color="neutral" variant="outline" size="sm">Download Excel template</UButton>
        </div>

        <div>
          <label :for="fileId" class="block text-sm font-medium">Excel workbook</label>
          <p :id="`${fileId}-hint`" class="mt-0.5 text-xs text-[var(--portal-muted)]">.xlsx file up to 4 MB with up to 2,000 people</p>
          <input :id="fileId" :aria-describedby="`${fileId}-hint`" type="file" accept=".xlsx" :disabled="busy"
            class="mt-2 block w-full rounded-lg border border-[var(--portal-border)] bg-[var(--portal-panel)] text-sm file:me-3 file:border-0 file:border-e file:border-[var(--portal-border)] file:bg-[var(--portal-hover)] file:px-3 file:py-2 file:text-[var(--portal-ink)]"
            @change="chooseFile" />
        </div>

        <p v-if="error" role="alert" class="text-sm text-error">{{ error }}</p>
        <section v-if="issues.length" aria-label="Workbook errors" class="rounded-xl border border-error/25 p-4 text-sm">
          <p role="status" class="font-semibold text-error">{{ issues.length }} {{ issues.length === 1 ? 'issue needs' : 'issues need' }} attention</p>
          <ul class="mt-2 max-h-56 space-y-2 overflow-y-auto">
            <li v-for="(issue, index) in issues.slice(0, 100)" :key="index">
              <span class="font-semibold">{{ issue.sheet }}<template v-if="issue.row"> · Row {{ issue.row }}</template><template v-if="issue.column"> · {{ issue.column }}</template></span>
              <p class="text-[var(--portal-muted)]">{{ issue.message }}</p>
            </li>
          </ul>
          <p class="mt-3 text-xs text-[var(--portal-muted)]">{{ issues.length > 100 ? 'Showing the first 100 issues. ' : '' }}Correct the workbook and upload it again.</p>
        </section>

        <section v-if="review" aria-label="Workbook review" class="space-y-3">
          <div role="status" class="flex items-start gap-2 rounded-xl bg-[var(--portal-hover)] p-3 text-sm">
            <CircleCheck aria-hidden="true" class="mt-0.5 size-4 shrink-0 text-[var(--portal-accent)]" />
            <div>
              <p class="font-semibold">Workbook validated</p>
              <p class="text-[var(--portal-muted)]">
                {{ review.people.length }} {{ review.people.length === 1 ? 'person' : 'people' }}
                · {{ parentLinks }} {{ parentLinks === 1 ? 'parent link' : 'parent links' }}
                · {{ partnerLinks }} {{ partnerLinks === 1 ? 'partner link' : 'partner links' }}
              </p>
            </div>
          </div>
          <dl class="grid gap-3 rounded-xl border border-[var(--portal-border)] p-4 text-sm sm:grid-cols-2">
            <div class="min-w-0">
              <dt class="font-semibold">Family tree</dt>
              <dd class="wrap-anywhere">{{ review.tree.name }}</dd>
              <dd v-if="review.tree.description" class="wrap-anywhere text-[var(--portal-muted)]">{{ review.tree.description }}</dd>
            </div>
            <div class="min-w-0">
              <dt class="font-semibold">Supplier</dt>
              <dd class="wrap-anywhere">{{ review.supplier.firstName }} {{ review.supplier.lastName }}</dd>
              <dd class="wrap-anywhere text-[var(--portal-muted)]">{{ review.supplier.email }}</dd>
              <dd v-if="review.supplier.phoneNumber" class="wrap-anywhere text-[var(--portal-muted)]">{{ review.supplier.phoneNumber }}</dd>
            </div>
          </dl>

          <div class="overflow-x-auto rounded-xl border border-[var(--portal-border)]">
            <table class="w-full min-w-[42rem] text-left text-sm">
              <caption class="sr-only">People to be added</caption>
              <thead class="bg-[var(--portal-hover)] text-xs text-[var(--portal-muted)]">
                <tr><th class="p-3">Row</th><th class="p-3">Person ID</th><th class="p-3">Name</th><th class="p-3">Birth and status</th>
                  <th class="p-3">Father ID</th><th class="p-3">Mother ID</th><th class="p-3">Partner ID</th></tr>
              </thead>
              <tbody class="divide-y divide-[var(--portal-border)]">
                <tr v-for="person in visiblePeople" :key="person.id">
                  <td class="p-3 text-[var(--portal-muted)]">{{ person.row }}</td>
                  <td class="wrap-anywhere p-3 font-medium">{{ person.id }}</td>
                  <td class="min-w-36 wrap-anywhere p-3">
                    <p class="font-semibold">{{ person.firstName }} {{ person.surname }}</p>
                    <p v-if="person.gender" class="text-xs text-[var(--portal-muted)]">{{ person.gender }}</p>
                    <p v-if="person.id.toLowerCase() === review.ownerPersonId?.toLowerCase()" class="text-xs text-[var(--portal-accent)]">Tree owner</p>
                  </td>
                  <td class="min-w-32 wrap-anywhere p-3">
                    <p>{{ person.birthDate?.slice(0, 10) || person.birthYear || '—' }}</p>
                    <p v-if="person.birthDate" class="text-xs text-[var(--portal-muted)]">{{ birthDisplays[person.birthDateDisplay || 'full'] }}</p>
                    <p class="text-xs text-[var(--portal-muted)]">{{ person.isLiving ? 'Alive' : 'Deceased' }}</p>
                    <p v-if="person.birthPlace" class="text-xs text-[var(--portal-muted)]">{{ person.birthPlace }}</p>
                  </td>
                  <td class="wrap-anywhere p-3">{{ person.fatherId || '—' }}</td>
                  <td class="wrap-anywhere p-3">{{ person.motherId || '—' }}</td>
                  <td class="wrap-anywhere p-3">{{ person.partnerId || '—' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <UPagination v-if="review.people.length > pageSize" v-model:page="page" :total="review.people.length" :items-per-page="pageSize" />
        </section>
      </div>
    </template>
    <template #footer>
      <UButton color="neutral" variant="ghost" :disabled="busy" @click="open = false">Cancel</UButton>
      <UButton v-if="review" class="dialog-primary" :loading="busy" @click="submit">Create family tree</UButton>
      <UButton v-else class="dialog-primary" :disabled="!file" :loading="busy" @click="submit">Validate workbook</UButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { CircleCheck } from 'lucide-vue-next'
import { officeError } from './manage'

interface Issue { sheet: string; row: number | null; column: string | null; message: string }
interface ImportPerson {
  row: number
  id: string
  firstName: string
  surname: string
  gender: string | null
  birthDate: string | null
  birthYear: number | null
  birthDateDisplay: 'full' | 'month-year' | 'year' | null
  isLiving: boolean
  birthPlace: string | null
  fatherId: string | null
  motherId: string | null
  partnerId: string | null
}
interface ValidReview {
  valid: true
  reviewToken: string
  tree: { name: string; description: string | null }
  supplier: { firstName: string; lastName: string; email: string; phoneNumber: string | null }
  ownerPersonId: string | null
  people: ImportPerson[]
}
type Review = ValidReview | { valid: false; issues: Issue[] }

const endpoint = '/api/office-admin/trees/import'
const fileId = useId()
const pageSize = 10
const birthDisplays = { full: 'Full date', 'month-year': 'Month and year', year: 'Year only' }
const open = ref(false)
const file = shallowRef<File>()
const busy = ref(false)
const review = shallowRef<ValidReview>()
const issues = ref<Issue[]>([])
const error = ref('')
const page = ref(1)
const visiblePeople = computed(() => review.value?.people.slice((page.value - 1) * pageSize, page.value * pageSize) ?? [])
const parentLinks = computed(() => review.value?.people.reduce((count, person) => count + Number(!!person.fatherId) + Number(!!person.motherId), 0) ?? 0)
const partnerLinks = computed(() => (review.value?.people.filter(person => person.partnerId).length ?? 0) / 2)

function resetReview() {
  review.value = undefined
  issues.value = []
  error.value = ''
  page.value = 1
}

watch(open, value => {
  if (!value) {
    file.value = undefined
    resetReview()
  }
})

function chooseFile(event: Event) {
  const input = event.target as HTMLInputElement
  file.value = input.files?.[0]
  resetReview()
}

async function submit() {
  if (!file.value || busy.value) return
  if (!/\.xlsx$/i.test(file.value.name) || file.value.size === 0 || file.value.size > 4 * 1024 * 1024) {
    error.value = 'Choose an Excel .xlsx workbook up to 4 MB.'
    return
  }
  busy.value = true
  error.value = ''
  issues.value = []
  const form = new FormData()
  form.append('workbook', file.value)
  try {
    if (review.value) {
      form.append('reviewToken', review.value.reviewToken)
      const created = await $fetch<{ tree: { id: string } }>(endpoint, { method: 'POST', body: form })
      open.value = false
      await navigateTo(`/office-admin/trees/${created.tree.id}`)
    } else {
      const response = await $fetch<Review>(`${endpoint}/validate`, { method: 'POST', body: form })
      if (response.valid) review.value = response
      else issues.value = response.issues
    }
  } catch (failure) {
    review.value = undefined
    issues.value = (failure as { data?: { issues?: Issue[] } })?.data?.issues ?? []
    error.value = officeError(failure)
  } finally {
    busy.value = false
  }
}
</script>
