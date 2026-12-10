<template>
  <section v-if="isLookup && !group" class="space-y-5">
    <div>
      <h2 ref="heading" tabindex="-1" class="text-xl font-bold">Lookups</h2>
      <p class="mt-1 text-sm text-[var(--portal-muted)]">Choose the portal dropdown or list you want to manage.</p>
    </div>
    <p v-if="groupsPending" role="status" class="text-sm text-[var(--portal-muted)]">Loading lookup groups…</p>
    <div v-else-if="groupsError" class="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)] p-4">
      <p role="alert" class="text-sm">Couldn’t load the lookup groups.</p>
      <UButton size="sm" variant="outline" color="neutral" :loading="groupsFetching" @click="reloadGroups()">Try again</UButton>
    </div>
    <ul v-else aria-label="Lookup groups" class="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      <li v-for="item in groups" :key="item.key" class="min-w-0">
        <NuxtLink :to="{ query: { section: 'lookups', lookup: item.key } }"
          class="flex h-full min-h-12 items-center justify-between gap-2 rounded-lg border border-[var(--portal-border)] bg-[var(--portal-panel)] px-3.5 py-2.5 text-sm font-semibold transition hover:border-[var(--portal-accent)] hover:bg-[var(--portal-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portal-accent)]">
          {{ item.label }}
          <ChevronRight class="size-4 shrink-0 text-[var(--portal-muted)]" aria-hidden="true" />
        </NuxtLink>
      </li>
    </ul>
  </section>

  <section v-else class="space-y-5">
    <UButton v-if="isLookup" :to="{ query: { section: 'lookups' } }" :active="false"
      variant="ghost" color="neutral" class="-ml-2">
      <ArrowLeft class="size-4" aria-hidden="true" />All lookups
    </UButton>
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 ref="heading" tabindex="-1" class="text-xl font-bold">{{ group?.label ?? 'Reference catalogs' }}</h2>
        <p class="mt-1 text-sm text-[var(--portal-muted)]">
          {{ isLookup ? 'Edit labels, set the display order and manage option availability.' : 'Manage clans and praises, totems, kinship terms and place suggestions.' }}
        </p>
      </div>
      <UButton v-if="canCreate" icon="i-lucide-plus" class="rounded-full" @click="edit()">Add {{ recordName }}</UButton>
    </div>
    <div class="flex flex-wrap gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4">
      <USelect v-if="!isLookup" v-model="catalog" :items="catalogs" aria-label="Reference catalog" class="w-full sm:w-52" />
      <USelect v-if="kind === 'clans'" v-model="tribeFilter" :items="[{ label: 'All tribes', value: '' }, ...tribes]"
        aria-label="Filter by tribe" class="w-full sm:w-52" />
      <UInput v-model="search" icon="i-lucide-search" :aria-label="isLookup ? 'Search options' : 'Search catalog'"
        :placeholder="isLookup ? 'Search options…' : 'Search records…'" class="w-full sm:flex-1" />
    </div>
    <p v-if="kind === 'places'" class="text-sm text-[var(--portal-muted)]">
      To edit a place from the built-in directory, select it when adding a place.
    </p>
    <p v-if="loadError" role="alert" class="text-sm text-red-700">{{ loadError }}</p>

    <div class="overflow-x-auto rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)]">
      <table class="w-full text-left text-sm" :class="isLookup ? 'min-w-[18rem]' : 'min-w-[32rem]'">
        <thead class="bg-[var(--portal-hover)] text-[var(--portal-muted)]">
          <tr><th class="p-3">Name</th><th class="p-3">{{ isLookup ? 'Value' : 'Details' }}</th><th class="p-3">Status</th><th class="p-3"><span class="sr-only">Actions</span></th></tr>
        </thead>
        <tbody class="divide-y divide-[var(--portal-border)]">
          <tr v-if="pending"><td colspan="4" class="p-4" role="status">Loading records…</td></tr>
          <tr v-else-if="!visibleRows.length"><td colspan="4" class="p-4 text-[var(--portal-muted)]">No records found.</td></tr>
          <tr v-for="row in visibleRows" v-else :key="keyOf(row)">
            <td class="p-3 font-semibold">{{ rowName(row) }}</td>
            <td class="p-3 text-[var(--portal-muted)]" :class="{ 'wrap-anywhere': isLookup }">{{ rowDetails(row) }}</td>
            <td class="p-3"><UBadge :color="row.isActive ? 'primary' : 'neutral'" variant="soft">{{ row.isActive ? 'Active' : 'Archived' }}</UBadge></td>
            <td class="p-3 text-right"><UButton color="neutral" variant="outline" size="sm"
              :aria-label="'Edit ' + rowName(row)" @click="edit(row)">Edit</UButton></td>
          </tr>
        </tbody>
      </table>
    </div>
    <UPagination v-if="kind !== 'options' && total > take" v-model:page="page" :total="total" :items-per-page="take" />

    <AppDialog v-model:open="editorOpen" :title="(editing ? 'Edit ' : 'Add ') + recordName" :size="kind === 'clans' ? 'large' : 'medium'" :busy="saving">
      <template #body>
        <form :id="formId" class="space-y-4" @submit.prevent="save">
          <ResidenceField v-if="kind === 'places' && !editing" :model-value="sourcePlace"
            built-in-only label="Find a place in the built-in directory" @update:model-value="applySource" />
          <div class="grid gap-4 sm:grid-cols-2">
            <UFormField v-for="field in fields" :key="field.key" :label="field.label" :required="field.required"
              :class="field.type === 'textarea' ? 'sm:col-span-2' : ''">
              <UTextarea v-if="field.type === 'textarea'" :model-value="getText(field.key)" class="w-full"
                :maxlength="field.maxLength" :rows="3" @update:model-value="draft[field.key] = $event" />
              <USelectMenu v-else-if="field.options" :model-value="getText(field.key)" :items="field.options" value-key="value"
                class="w-full" @update:model-value="draft[field.key] = $event" />
              <UInput v-else :model-value="getText(field.key)" :type="field.type ?? 'text'" :step="field.type === 'number' && kind === 'places' ? 'any' : undefined"
                :required="field.required" :readonly="field.immutable && !!editing" :maxlength="field.maxLength" class="w-full"
                @update:model-value="setField(field, $event)" />
            </UFormField>
          </div>

          <template v-if="kind === 'clans'">
            <div class="flex flex-wrap gap-4">
              <UCheckbox v-for="flag in clanFlags" :key="flag.key" :label="flag.label" :model-value="draft[flag.key] === true"
                @update:model-value="draft[flag.key] = $event === true" />
            </div>
            <fieldset class="space-y-3 rounded-lg border border-[var(--portal-border)] p-4">
              <legend class="px-2 text-sm font-semibold">Aliases</legend>
              <div v-for="(alias, index) in aliases" :key="index" class="grid items-start gap-2 sm:grid-cols-[2fr_1fr_5rem_auto]">
                <UInput v-model="alias.alias" :aria-label="'Alias ' + (index + 1)" required placeholder="Alias" class="w-full" maxlength="200" />
                <USelect v-model="alias.aliasType" :items="aliasTypes" :aria-label="'Alias type ' + (index + 1)" class="w-full" />
                <UInput v-model.number="alias.sortOrder" type="number" :aria-label="'Alias order ' + (index + 1)" class="w-full" />
                <UButton type="button" variant="ghost" color="neutral" icon="i-lucide-x" :aria-label="'Remove alias ' + (index + 1)" @click="aliases.splice(index, 1)" />
              </div>
              <UButton type="button" color="neutral" variant="outline" size="sm" @click="aliases.push({ alias: '', aliasType: aliasTypes[0]?.value ?? 'other', sortOrder: aliases.length * 10 })">Add alias</UButton>
            </fieldset>
            <fieldset class="space-y-3 rounded-lg border border-[var(--portal-border)] p-4">
              <legend class="px-2 text-sm font-semibold">Praise lines</legend>
              <div v-for="(line, index) in praiseLines" :key="index" class="grid items-start gap-2 sm:grid-cols-[1fr_5rem_auto]">
                <UTextarea v-model="line.praiseLine" :aria-label="'Praise line ' + (index + 1)" required :rows="2" class="w-full" maxlength="500" />
                <UInput v-model.number="line.sortOrder" :aria-label="'Praise line order ' + (index + 1)" type="number" class="w-full" />
                <UButton type="button" variant="ghost" color="neutral" icon="i-lucide-x" :aria-label="'Remove praise line ' + (index + 1)" @click="praiseLines.splice(index, 1)" />
              </div>
              <UButton type="button" color="neutral" variant="outline" size="sm" @click="praiseLines.push({ praiseLine: '', sortOrder: praiseLines.length * 10 })">Add praise line</UButton>
            </fieldset>
          </template>

          <UCheckbox label="Available in the portal" :model-value="draft.isActive === true" @update:model-value="draft.isActive = $event === true" />
          <p v-if="formError" role="alert" class="text-sm text-red-700">{{ formError }}</p>
        </form>
      </template>
      <template #footer>
        <UButton v-if="editing?.isActive" type="button" color="neutral" variant="ghost" class="mr-auto" :disabled="saving" @click="archive">Archive</UButton>
        <UButton type="button" color="neutral" variant="ghost" :disabled="saving" @click="editorOpen = false">Cancel</UButton>
        <UButton type="submit" :form="formId" class="dialog-primary" :loading="saving">Save {{ recordName }}</UButton>
      </template>
    </AppDialog>
  </section>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { ArrowLeft, ChevronRight } from 'lucide-vue-next'
import { useLookupOptions, type LookupChoice } from '~/composables/usePortalLookups'
import type { ResidenceValue } from '~/utils/residenceSearch'
import { officeError, type OfficePage } from './manage'

type Catalog = 'clans' | 'totems' | 'kinship-terms' | 'places'
type Kind = Catalog | 'options'
type Row = Record<string, unknown> & { id?: string; clanKey?: string; value?: string; isActive?: boolean }
interface LookupGroup { key: string; label: string; allowsCustomValues: boolean }
interface Field {
  key: string
  label: string
  type?: 'text' | 'textarea' | 'number'
  required?: boolean
  immutable?: boolean
  maxLength?: number
  options?: LookupChoice[]
}
interface Alias { alias: string; aliasType: string; sortOrder: number }
interface PraiseLine { praiseLine: string; sortOrder: number }

const props = defineProps<{ mode: 'lookups' | 'catalogs' }>()
const route = useRoute()
const root = '/api/office-admin/catalogs'
const queryClient = useQueryClient()
const isLookup = computed(() => props.mode === 'lookups')
const catalog = ref<Catalog>('clans')
const kind = computed<Kind>(() => isLookup.value ? 'options' : catalog.value)
const tribeFilter = ref('')
const heading = ref<HTMLElement | null>(null)
const {
  data: groups, isPending: groupsPending, isFetching: groupsFetching, error: groupsError, refetch: reloadGroups,
} = useQuery({
  queryKey: ['office-lookup-groups'],
  queryFn: () => $fetch<LookupGroup[]>(`${root}/options`),
  enabled: computed(() => import.meta.client && isLookup.value),
  retry: false,
})
const group = computed(() => isLookup.value ? groups.value?.find(item => item.key === route.query.lookup) : undefined)
const catalogs: LookupChoice<Catalog>[] = [
  { value: 'clans', label: 'Clans and praises' }, { value: 'totems', label: 'Totems' },
  { value: 'kinship-terms', label: 'Kinship dictionary' }, { value: 'places', label: 'Place suggestions' },
]
const names: Record<Kind, string> = { clans: 'clan', totems: 'totem', 'kinship-terms': 'term', places: 'place', options: 'option' }
const recordName = computed(() => names[kind.value])
const canCreate = computed(() => !isLookup.value || group.value?.allowsCustomValues === true)
const tribes = useLookupOptions('tribes')
const languages = useLookupOptions('kinship-languages')
const sides = useLookupOptions('lineage-sides')
const aliasTypes = useLookupOptions('clan-alias-types')
const reviews = useLookupOptions('clan-review-statuses')
const fields = computed<Field[]>(() => {
  switch (kind.value) {
    case 'options': return [
      { key: 'value', label: 'Value', required: true, immutable: true, maxLength: 64 },
      { key: 'label', label: 'Display label', required: true, maxLength: 120 },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
    ]
    case 'totems': return [
      { key: 'vernacularName', label: 'Vernacular name', required: true, immutable: true, maxLength: 100 },
      { key: 'englishName', label: 'Display name', required: true, maxLength: 100 },
      { key: 'meaning', label: 'Meaning', type: 'textarea', maxLength: 250 },
    ]
    case 'kinship-terms': return [
      { key: 'languageCode', label: 'Language', options: languages.value, required: true },
      { key: 'relationKey', label: 'Relationship key', required: true, maxLength: 64 },
      { key: 'side', label: 'Family side', options: sides.value, required: true },
      { key: 'vernacularName', label: 'Vernacular term', required: true, maxLength: 128 },
      { key: 'englishGloss', label: 'English gloss', required: true, maxLength: 128 },
      { key: 'culturalMeaning', label: 'Cultural meaning', type: 'textarea', maxLength: 500 },
    ]
    case 'places': return [
      { key: 'city', label: 'City or town', required: true, maxLength: 120 },
      { key: 'country', label: 'Country', required: true, maxLength: 120 },
      { key: 'region', label: 'Region', maxLength: 120 },
      { key: 'countryCode', label: 'Country code', maxLength: 2 },
      { key: 'latitude', label: 'Latitude', type: 'number' },
      { key: 'longitude', label: 'Longitude', type: 'number' },
    ]
    case 'clans': return [
      { key: 'clanKey', label: 'Clan key', required: true, immutable: true, maxLength: 64 },
      { key: 'tribe', label: 'Tribe', options: tribes.value, required: true },
      { key: 'clanName', label: 'Clan name', required: true, maxLength: 120 },
      { key: 'displayLabel', label: 'Display label', required: true, maxLength: 120 },
      { key: 'name', label: 'Alternate name in source', maxLength: 120 },
      { key: 'subtitle', label: 'Subtitle', maxLength: 200 },
      { key: 'leadPraise', label: 'Lead praise', maxLength: 250 },
      { key: 'geographicRegion', label: 'Geographic region', maxLength: 200 },
      { key: 'totemKey', label: 'Totem key', maxLength: 100 },
      { key: 'totemLabel', label: 'Totem label', maxLength: 120 },
      { key: 'parentRoyalHouse', label: 'Parent royal house', maxLength: 120 },
      { key: 'reviewStatus', label: 'Review status', options: reviews.value, required: true },
      { key: 'sortOrder', label: 'Display order', type: 'number' },
      { key: 'sharedAncestors', label: 'Shared ancestors', type: 'textarea', maxLength: 4000 },
      { key: 'relatedClans', label: 'Related clans', type: 'textarea', maxLength: 4000 },
      { key: 'note', label: 'Notes', type: 'textarea', maxLength: 4000 },
      { key: 'sourceNotes', label: 'Source notes', type: 'textarea', maxLength: 4000 },
    ]
  }
})

const clanFlags = [
  { key: 'isTotemVerified', label: 'Verified totem' },
  { key: 'isRoyalHouse', label: 'Royal house' },
  { key: 'allowUserRequests', label: 'Allow user requests' },
]
const search = ref('')
const catalogSearch = computed(() => isLookup.value ? '' : search.value.trim())
const page = ref(1)
const take = 25
const total = ref(0)
const rows = ref<Row[]>([])
const pending = ref(true)
const loadError = ref('')
let request: AbortController | undefined
const base = computed(() => {
  if (!isLookup.value) return `${root}/${catalog.value}`
  return group.value ? `${root}/options/${encodeURIComponent(group.value.key)}` : null
})
const visibleRows = computed(() => !isLookup.value ? rows.value : rows.value.filter(row =>
  `${row.label} ${row.value}`.toLowerCase().includes(search.value.trim().toLowerCase())))
const editorOpen = ref(false)
const saving = ref(false)
const formError = ref('')
const editing = ref<Row>()
const draft = ref<Row>({})
const aliases = ref<Alias[]>([])
const praiseLines = ref<PraiseLine[]>([])
const sourcePlace = ref<ResidenceValue | null>(null)
const formId = useId()

function keyOf(row: Row) { return String(row.id ?? row.clanKey ?? row.value ?? '') }

function rowName(row: Row) {
  return String(row.displayLabel ?? row.englishName ?? row.vernacularName ?? row.city ?? row.label ?? '')
}
function rowDetails(row: Row) {
  switch (kind.value) {
    case 'clans': return [tribes.value.find(tribe => tribe.value === row.tribe)?.label ?? row.tribe, row.reviewStatus].join(' · ')
    case 'totems': return String(row.vernacularName ?? '')
    case 'kinship-terms': return [row.languageName, row.relationKey, row.side].join(' · ')
    case 'places': return [row.region, row.country].filter(Boolean).join(', ')
    case 'options': return String(row.value ?? '')
  }
}

async function load() {
  request?.abort()
  const endpoint = base.value
  if (!endpoint) return
  const current = new AbortController()
  request = current
  pending.value = true
  loadError.value = ''
  try {
    if (isLookup.value) {
      const data = await $fetch<Row[]>(endpoint, { signal: current.signal })
      if (!current.signal.aborted) rows.value = data
    } else {
      const data = await $fetch<OfficePage<Row>>(endpoint, {
        signal: current.signal, query: {
          search: catalogSearch.value, tribe: kind.value === 'clans' ? tribeFilter.value : undefined, skip: (page.value - 1) * take, take,
        },
      })
      if (!current.signal.aborted) {
        rows.value = data.items
        total.value = data.total
      }
    }
  } catch (failure) {
    if (!current.signal.aborted) loadError.value = officeError(failure)
  } finally {
    if (!current.signal.aborted) pending.value = false
  }
}

function edit(row?: Row) {
  editing.value = row
  draft.value = row ? { ...row } : {
    isActive: true, tribe: tribeFilter.value || tribes.value[0]?.value, reviewStatus: 'draft',
    sortOrder: 0, languageCode: languages.value[0]?.value, side: 'Neutral',
    allowUserRequests: true, isRoyalHouse: false, isTotemVerified: false,
  }
  aliases.value = ((row?.aliases as Alias[] | undefined) ?? []).map(item => ({ ...item }))
  praiseLines.value = ((row?.praiseLines as PraiseLine[] | undefined) ?? []).map(item => ({ ...item }))
  sourcePlace.value = null
  formError.value = ''
  editorOpen.value = true
}

function getText(key: string) { return String(draft.value[key] ?? '') }
function setField(field: Field, value: string | number) {
  draft.value[field.key] = field.type === 'number' ? (value === '' ? null : Number(value)) : value
}

function applySource(place: ResidenceValue | null) {
  sourcePlace.value = place
  if (place) Object.assign(draft.value, { ...place, sourcePlaceId: place.placeId })
  else draft.value.sourcePlaceId = null
}

async function mutate(method: 'POST' | 'PUT' | 'DELETE') {
  const endpoint = base.value
  if (!endpoint || saving.value) return
  saving.value = true
  formError.value = ''
  try {
    const body = { ...draft.value, aliases: aliases.value, praiseLines: praiseLines.value }
    const path = editing.value ? `${endpoint}/${encodeURIComponent(keyOf(editing.value))}` : endpoint
    await $fetch(path, method === 'DELETE' ? { method } : { method, body })
    editorOpen.value = false
    await queryClient.invalidateQueries({ queryKey: ['portal-lookups'] })
    await load()
  } catch (failure) {
    formError.value = officeError(failure)
  } finally {
    saving.value = false
  }
}

function save() { void mutate(editing.value ? 'PUT' : 'POST') }
function archive() { void mutate('DELETE') }

watch(base, () => {
  search.value = ''
  rows.value = []
  total.value = 0
  editorOpen.value = false
})
watch([base, tribeFilter, catalogSearch], () => {
  if (page.value !== 1) page.value = 1
  else void load()
}, { immediate: true })
watch(page, load)
watch(() => route.query.lookup, () => {
  if (isLookup.value) heading.value?.focus()
}, { flush: 'post' })
onBeforeUnmount(() => request?.abort())
</script>
