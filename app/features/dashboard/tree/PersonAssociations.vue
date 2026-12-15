<template>
  <section v-if="canEdit || records.length" class="associations">
    <div class="association-head">
      <h3>Residences, households and heritage</h3>
      <UButton v-if="canEdit && !draft" color="neutral" variant="outline" size="xs" @click="start()">Add record</UButton>
    </div>
    <ul v-if="records.length" class="association-list">
      <li v-for="record in records" :key="record.id">
        <div>
          <strong>{{ record.label }}<template v-if="record.country">, {{ record.country }}</template></strong>
          <small>{{ kindLabel(record.kind) }}<template v-if="record.isPrivate"> · Private</template></small>
          <small v-if="record.startsOn || record.endsOn">{{ record.startsOn || 'Unknown start' }} · {{ record.endsOn || 'Ongoing' }}</small>
          <small v-if="record.community || record.languageCode">{{ [record.community, record.languageCode].filter(Boolean).join(' · ') }}</small>
          <small>{{ evidenceLabels[record.evidence] }}</small>
          <small v-if="record.address">{{ record.address }}</small>
          <GooglePlaceDetails v-if="record.googlePlaceId" :place-id="record.googlePlaceId" />
        </div>
        <UButton v-if="canEdit && record.revision" color="neutral" variant="ghost" size="xs"
          :aria-label="'Edit ' + record.label" @click="start(record)">Edit</UButton>
      </li>
    </ul>
    <form v-if="draft" class="association-form" @submit.prevent="save">
      <UFormField label="Record type" required>
        <USelect v-model="draft.kind" :items="[...kinds]" class="w-full" />
      </UFormField>
      <ResidenceField v-if="draft.kind === 'residence'" :model-value="draftResidence" label="Location" class="association-span"
        @update:model-value="updateResidence" />
      <UFormField v-else label="Name" required>
        <UInput v-model.trim="draft.label" maxlength="150" required class="w-full" />
      </UFormField>
      <UFormField v-if="draft.kind !== 'residence'" label="Community or context">
        <UInput v-model.trim="draft.community" maxlength="150" class="w-full" />
      </UFormField>
      <UFormField label="Language">
        <USelectMenu v-model="draft.languageCode" :items="languages" value-key="value" class="w-full" />
      </UFormField>
      <UFormField label="From">
        <UInput v-model.trim="draft.startsOn" placeholder="Year or date" maxlength="11" class="w-full" />
      </UFormField>
      <UFormField label="Until">
        <UInput v-model.trim="draft.endsOn" placeholder="Year or date" maxlength="11" class="w-full" />
      </UFormField>
      <UFormField label="Evidence">
        <USelect v-model="draft.evidence" :items="states" class="w-full" />
      </UFormField>
      <UFormField label="Evidence reference">
        <UInput v-model.trim="draft.source" maxlength="500" class="w-full" />
      </UFormField>
      <label class="association-span association-check">
        <input v-model="draft.isPrivate" type="checkbox" :disabled="draft.kind === 'household' || draft.evidence === 'disputed'" />
        {{ draft.kind === 'household' || draft.evidence === 'disputed' ? 'Private record' : 'Only I can see this record' }}
      </label>
      <p v-if="error" role="alert" class="association-span association-error">{{ error }}</p>
      <div class="association-span association-actions">
        <UButton v-if="draft.revision" color="error" variant="ghost" size="sm" :disabled="busy" @click="remove">Remove</UButton>
        <UButton color="neutral" variant="ghost" size="sm" :disabled="busy" @click="draft = null">Cancel</UButton>
        <UButton type="submit" class="dialog-primary" size="sm" :loading="busy">Save record</UButton>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { evidenceLabels } from './api/connections'
import { useLookupOptions } from '~/composables/usePortalLookups'
import type { ResidenceValue } from '~/utils/residenceSearch'

const props = defineProps<{ personId: string, treeId?: string, canEdit: boolean }>()
const queryClient = useQueryClient()
const kinds = [
  { value: 'residence', label: 'Residence' },
  { value: 'household', label: 'Household membership' },
  { value: 'clan', label: 'Clan affiliation' },
  { value: 'totem', label: 'Totem' },
  { value: 'praise-name', label: 'Praise name' },
  { value: 'lineage', label: 'Cultural lineage' },
  { value: 'royal-lineage', label: 'Royal lineage claim' },
] as const
const states = Object.entries(evidenceLabels).map(([value, label]) => ({ value, label }))
const languages = useLookupOptions<string>('languages', [{ value: 'en', label: 'English' }])
interface Association {
  id: string
  kind: typeof kinds[number]['value']
  label: string
  country: string
  address?: string | null
  googlePlaceId?: string | null
  updatePreciseLocation?: boolean
  community: string
  languageCode: string
  startsOn: string
  endsOn: string
  evidence: keyof typeof evidenceLabels
  source: string
  isPrivate: boolean
  revision?: string
}
const path = computed(() => '/api/tree/people/' + encodeURIComponent(props.personId) + '/associations')
const key = computed(() => ['person', props.personId, 'associations', props.treeId, props.canEdit])
const { data } = useQuery({
  queryKey: key,
  queryFn: ({ signal }) => $fetch<Association[]>(path.value, { query: { treeId: props.treeId, includePrivate: props.canEdit }, signal }),
  enabled: computed(() => import.meta.client && !!props.personId),
  gcTime: 0,
  retry: false,
})
const records = computed(() => data.value ?? [])
const draft = ref<Association | null>(null)
const draftResidence = computed<ResidenceValue | null>(() => {
  const form = draft.value
  if (!form || form.kind !== 'residence' || !(form.label || form.address || form.googlePlaceId)) return null
  return { city: form.label, country: form.country, address: form.address, googlePlaceId: form.googlePlaceId }
})
const busy = ref(false)
const error = ref('')

const kindLabel = (kind: Association['kind']) => kinds.find(item => item.value === kind)?.label ?? kind
function start(record?: Association) {
  error.value = ''
  draft.value = record ? {
    ...record, country: record.country ?? '', community: record.community ?? '',
    languageCode: record.languageCode ?? '', startsOn: record.startsOn ?? '', endsOn: record.endsOn ?? '', source: record.source ?? '',
  } : { id: crypto.randomUUID(), kind: 'residence', label: '', country: '', community: '',
    languageCode: '', startsOn: '', endsOn: '', evidence: 'reported', source: '', isPrivate: false }
}
function updateResidence(value: ResidenceValue | null) {
  if (!draft.value) return
  Object.assign(draft.value, {
    label: value?.city ?? '', country: value?.country ?? '', address: value?.address ?? null,
    googlePlaceId: value?.googlePlaceId ?? null, updatePreciseLocation: true,
  })
}
async function change(method: 'PUT' | 'DELETE') {
  const form = draft.value
  if (!form || busy.value) return
  busy.value = true
  error.value = ''
  try {
    const label = form.label || (form.googlePlaceId ? 'Google Maps place' : form.address ? 'Address' : '')
    await $fetch(path.value + '/' + form.id, {
      method, query: { treeId: props.treeId, revision: method === 'DELETE' ? form.revision : undefined },
      body: method === 'PUT' ? { ...form, label, expectedRevision: form.revision } : undefined,
    })
    draft.value = null
    await Promise.all([queryClient.invalidateQueries({ queryKey: key.value }), queryClient.invalidateQueries({ queryKey: ['tree'] })])
  } catch (reason) {
    error.value = (reason as { data?: { message?: string } }).data?.message ?? 'This record could not be saved. Try again.'
  } finally {
    busy.value = false
  }
}
const save = () => change('PUT')
function remove() {
  if (window.confirm('Remove this record?')) void change('DELETE')
}
</script>

<style scoped>
.associations { margin-bottom: 20px; border: 1px solid var(--portal-border); border-radius: 12px; padding: 16px; }
.association-head, .association-list li, .association-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.association-head h3 { margin: 0; color: var(--portal-brand); font-size: .94rem; font-weight: 650; }
.association-list li { padding: 9px 0; border-bottom: 1px solid var(--portal-border); overflow-wrap: anywhere; }
.association-list small { display: block; color: var(--portal-muted); font-size: .75rem; }
.association-form { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; padding-top: 12px; }
.association-span { grid-column: 1 / -1; }
.association-check { font-size: .85rem; }
.association-check input { accent-color: var(--portal-brand); }
.association-actions { justify-content: end; }
.association-error { color: var(--ui-error); }
@media (max-width: 450px) { .association-form { grid-template-columns: 1fr; } }
</style>
