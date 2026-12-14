<template>
  <AppDialog :open="open" :title="connection ? 'Edit relationship' : 'Add a relationship'" size="large"
    :busy="busy" @update:open="changeOpen">
    <template #body>
      <div class="connection-editor">
        <form id="family-connection-form" class="editor-fields" @submit.prevent="review(false)">
          <section class="editor-section">
            <h3>People and role</h3>
            <div v-if="connection" class="participants">
              <span>{{ nameOf(connection.fromPersonId) }}</span>
              <span>{{ nameOf(connection.toPersonId) }}</span>
            </div>
            <template v-else>
              <p class="editor-description">Starting with <strong>{{ nameOf(anchorId) }}</strong></p>
              <div class="source-options" role="group" aria-label="Person source">
                <button type="button" :aria-pressed="source === 'existing'" @click="source = 'existing'">From this tree</button>
                <button type="button" :aria-pressed="source === 'new'" @click="source = 'new'">New person</button>
              </div>
              <UFormField v-if="source === 'existing'" label="Person to link" required>
                <USelectMenu v-model="personId" :items="personOptions" value-key="value"
                  placeholder="Search family members" class="w-full" />
              </UFormField>
              <div v-else class="field-grid">
                <UFormField label="First name" required>
                  <UInput v-model.trim="newPerson.firstName" maxlength="100" required class="w-full" />
                </UFormField>
                <UFormField label="Surname">
                  <UInput v-model.trim="newPerson.lastName" maxlength="100" class="w-full" />
                </UFormField>
                <BirthDateFields v-model:date="newPerson.birthDate" v-model:year="newPerson.birthYear"
                  v-model:display="newPerson.birthDateDisplay" class="span-fields" />
                <UFormField label="Life status">
                  <USelect v-model="newPerson.isLiving" :items="lifeStatuses" class="w-full" />
                </UFormField>
                <label v-if="allowPrivate && fields.visibility !== 'family'" class="check-row">
                  <input v-model="newPerson.isPrivate" type="checkbox" /> Keep this person private
                </label>
              </div>
            </template>
            <div class="field-grid">
              <UFormField label="Relationship role" required>
                <USelectMenu v-model="fields.role" :items="roles" value-key="value" class="w-full" />
              </UFormField>
              <UFormField v-if="!connection && !symmetric" label="Who has this role?">
                <USelect v-model="direction" :items="directions" class="w-full" />
              </UFormField>
              <UFormField v-if="parentageRole" label="Family side">
                <USelect v-model="fields.side" :items="sides" class="w-full" />
              </UFormField>
            </div>
            <fieldset v-if="fields.role === 'sibling' && (!connection || connection.fields.role === 'sibling')" class="shared-parents">
              <legend>Which parents do they share?</legend>
              <p class="editor-description">Select each parent to link. You can also record a sibling relationship on its own.</p>
              <label v-for="parent in parents" :key="parent.fromPersonId" class="check-row">
                <input v-if="targetParentIds.has(parent.fromPersonId)" type="checkbox" checked disabled />
                <input v-else v-model="sharedParentIds" type="checkbox" :value="parent.fromPersonId" />
                <span><strong>{{ nameOf(parent.fromPersonId) }}</strong><small>{{ parent.label }}
                  <template v-if="targetParentIds.has(parent.fromPersonId)"> · Already shared</template></small></span>
              </label>
              <p v-if="!parents.length" class="editor-description">No eligible parents are recorded for {{ nameOf(anchorId) }}.</p>
            </fieldset>
          </section>

          <section class="editor-section">
            <h3>Evidence and visibility</h3>
            <div class="field-grid">
              <UFormField label="Evidence state">
                <USelect v-model="fields.evidence" :items="evidenceOptions" class="w-full" />
              </UFormField>
              <UFormField label="Who can see it?">
                <USelect v-model="fields.visibility" :items="visibilityOptions" class="w-full" />
              </UFormField>
              <UFormField label="Family term" :required="fields.role === 'address-term'">
                <UInput :model-value="fields.term ?? undefined" @update:model-value="fields.term = $event?.trim()" maxlength="150" class="w-full" />
              </UFormField>
              <UFormField label="Language" :required="fields.role === 'address-term'">
                <USelectMenu :model-value="fields.languageCode ?? undefined" @update:model-value="fields.languageCode = $event" :items="languages" value-key="value" class="w-full" />
              </UFormField>
              <UFormField label="Effective from" :required="fields.role === 'legal-parent'">
                <UInput :model-value="fields.startsOn ?? undefined" @update:model-value="fields.startsOn = $event?.trim()" placeholder="YYYY or YYYY-MM-DD" maxlength="11" class="w-full" />
              </UFormField>
              <UFormField label="Effective until">
                <UInput :model-value="fields.endsOn ?? undefined" @update:model-value="fields.endsOn = $event?.trim()" placeholder="YYYY or YYYY-MM-DD" maxlength="11" class="w-full" />
              </UFormField>
            </div>
            <p class="editor-description">Use a year, month, or full date. Prefix an approximate date with ~.</p>
            <div class="field-grid">
              <UFormField label="Jurisdiction" :required="fields.role === 'legal-parent'">
                <UInput :model-value="fields.jurisdiction ?? undefined" @update:model-value="fields.jurisdiction = $event?.trim()" maxlength="120" class="w-full" />
              </UFormField>
              <UFormField label="Community or context">
                <UInput :model-value="fields.context ?? undefined" @update:model-value="fields.context = $event?.trim()" maxlength="150" class="w-full" />
              </UFormField>
              <UFormField label="Evidence reference" :required="fields.role === 'legal-parent'" class="span-fields">
                <UTextarea :model-value="fields.source ?? undefined" @update:model-value="fields.source = $event?.trim()" maxlength="500" :rows="2" class="w-full" />
              </UFormField>
              <UFormField label="Status">
                <USelect :model-value="fields.status ?? undefined" @update:model-value="fields.status = $event" :items="statusOptions" class="w-full" />
              </UFormField>
              <UFormField v-if="fields.role === 'partner'" label="Partnership type">
                <USelect :model-value="fields.partnershipType ?? undefined" @update:model-value="fields.partnershipType = $event" :items="partnershipTypes" class="w-full" />
              </UFormField>
              <UFormField v-if="fields.role === 'partner'" label="Recorded recognition" class="span-fields">
                <UInput :model-value="fields.recognition ?? undefined" @update:model-value="fields.recognition = $event?.trim()" maxlength="150" class="w-full" />
              </UFormField>
            </div>
            <fieldset v-if="fields.role === 'partner'" class="shared-parents">
              <legend>Partnership events</legend>
              <div v-for="(event, index) in events" :key="index" class="event-row">
                <UInput v-model.trim="event.label" aria-label="Event name" maxlength="100" placeholder="Ceremony or milestone" />
                <UInput :model-value="event.date ?? undefined" @update:model-value="event.date = $event?.trim()" aria-label="Event date" maxlength="11" placeholder="Year or date" />
                <UButton type="button" color="neutral" variant="ghost" :aria-label="'Remove event ' + (index + 1)"
                  icon="i-lucide-x" @click="events.splice(index, 1)" />
              </div>
              <UButton v-if="events.length < 12" type="button" color="neutral" variant="outline" size="sm" @click="events.push({ label: '', date: '' })">Add event</UButton>
            </fieldset>
          </section>
        </form>

        <section class="editor-section preview" aria-live="polite">
          <h3>Relationship preview</h3>
          <div v-if="fields.role === 'sibling'" class="parent-preview">
            <div v-for="column in parentPreview" :key="column.kind" class="parent-preview-branch">
              <div class="parent-preview-people">
                <span v-for="parent in column.parents" :key="parent.id" :class="{ added: parent.added }">
                  {{ nameOf(parent.id) }}<small v-if="parent.added">Proposed link</small>
                </span>
                <small v-if="!column.parents.length">No parent recorded</small>
              </div>
              <i aria-hidden="true"></i>
              <strong>{{ column.name }}</strong>
            </div>
          </div>
          <template v-if="plan">
            <div v-if="plan.newPersonName" class="preview-person"><strong>{{ plan.newPersonName }}</strong><small>{{ plan.privatePerson ? 'New private person' : 'New person' }}</small></div>
            <template v-for="group in previewGroups" :key="group.label">
              <div v-if="group.items.length" class="preview-group">
                <h4>{{ group.label }}</h4>
                <ul>
                  <li v-for="item in group.items" :key="item.id">
                    <strong>{{ nameOf(item.fromPersonId) }}</strong>
                    <span class="preview-link"><i></i>{{ connectionTitle(item) }}<i></i></span>
                    <strong>{{ nameOf(item.toPersonId) }}</strong>
                  </li>
                </ul>
              </div>
            </template>
            <p class="editor-description">Only the listed relationships will change.</p>
          </template>
          <template v-else>
            <div v-if="fields.role !== 'sibling' && (connection || anchorId)" class="preview-simple">
              <span>{{ nameOf(connection?.fromPersonId || anchorId) }}</span>
              <i></i>
              <span>{{ connection ? nameOf(connection.toPersonId) : source === 'new' ? newPerson.firstName || 'New person' : nameOf(personId) || 'Choose a person' }}</span>
            </div>
            <p class="editor-description">Review the proposed changes before you save.</p>
          </template>
          <p v-if="error" class="editor-error" role="alert">{{ error }}</p>
        </section>
      </div>
    </template>
    <template #footer>
      <UButton v-if="connection && !plan" color="error" variant="ghost" class="mr-auto" :disabled="busy" @click="review(true)">Remove connection</UButton>
      <UButton color="neutral" variant="ghost" :disabled="busy" @click="changeOpen(false)">Cancel</UButton>
      <UButton v-if="plan" class="dialog-primary" :loading="busy" @click="save">Confirm changes</UButton>
      <UButton v-else type="submit" form="family-connection-form" class="dialog-primary" :loading="busy">
        Review changes
      </UButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppDialog from '~/components/AppDialog.vue'
import type { BirthDateDisplay } from '~/utils/birthDate'
import BirthDateFields from '~/components/BirthDateFields.vue'
import { useLookupOptions } from '~/composables/usePortalLookups'
import { connectionApi } from '~/features/dashboard/tree/api'
import {
  activeOn, connectionRoles, connectionTitle, evidenceLabels, NEW_PERSON, privateRole, visibilityLabels,
  type ConnectionChange, type ConnectionFields, type ConnectionPlan, type ConnectionRecord, type ConnectionRole,
} from '~/features/dashboard/tree/api/connections'
import type { ExplorerPerson } from '~/features/dashboard/tree/api/types'

const props = defineProps<{
  open: boolean
  anchorId: string
  people: ExplorerPerson[]
  connections: ConnectionRecord[]
  treeId?: string
  connection?: ConnectionRecord | null
  allowPrivate: boolean
  initialRole?: ConnectionRole
  initialDirection?: 'anchor' | 'other'
  initialSource?: 'new' | 'existing'
}>()
const emit = defineEmits<{
  'update:open': [open: boolean]
  saved: [receipt: { personId?: string | null }]
}>()

const languages = useLookupOptions<string>('languages', [{ value: 'en', label: 'English' }])
const sides = [{ value: 'neutral', label: 'Unspecified' }, { value: 'maternal', label: 'Maternal' }, { value: 'paternal', label: 'Paternal' }]
const lifeStatuses = [{ value: true, label: 'Alive' }, { value: false, label: 'Deceased' }]
const partnershipTypes: NonNullable<ConnectionFields['partnershipType']>[] = ['unspecified', 'partner', 'married', 'civil', 'customary', 'religious']
const evidenceOptions = Object.entries(evidenceLabels).map(([value, label]) => ({ value, label }))
const roles = computed(() => connectionRoles.filter(role => props.allowPrivate || !privateRole(role.value)))
const source = ref<'existing' | 'new'>('existing')
const direction = ref<'anchor' | 'other'>('other')
const personId = ref('')
const fields = reactive<ConnectionFields>({ role: 'parent', evidence: 'reported', visibility: 'family', side: 'neutral' })
const events = ref<NonNullable<ConnectionFields['events']>>([])
const sharedParentIds = ref<string[]>([])
const newPerson = reactive({ firstName: '', lastName: '', birthDate: '', birthYear: '', birthDateDisplay: 'year' as BirthDateDisplay, isLiving: true, isPrivate: false })
const plan = ref<ConnectionPlan | null>(null)
const prepared = ref<ConnectionChange | null>(null)
const changeId = ref('')
const error = ref('')
const busy = ref(false)
const baseline = ref('')
const symmetric = computed(() => ['partner', 'sibling', 'step-sibling'].includes(fields.role))
const parentageRole = computed(() => ['parent', 'biological-parent', 'adoptive-parent', 'legal-parent', 'genetic-parent'].includes(fields.role))
const statusOptions = computed<NonNullable<ConnectionFields['status']>[]>(() => fields.role === 'partner'
  ? ['unspecified', 'active', 'separated', 'divorced', 'widowed', 'ended'] : ['unspecified', 'active', 'ended'])
const visibilityOptions = computed(() => Object.entries(visibilityLabels)
  .filter(([value]) => (props.allowPrivate || value === 'family') && (!privateRole(fields.role) || value !== 'family') &&
    (fields.evidence !== 'disputed' || value === 'research'))
  .map(([value, label]) => ({ value, label })))
const directions = computed(() => [
  { value: 'anchor', label: nameOf(props.anchorId) },
  { value: 'other', label: source.value === 'new' ? newPerson.firstName || 'New person' : nameOf(personId.value) || 'Person to link' },
])
const personOptions = computed(() => props.people.filter(person => person.id !== props.anchorId)
  .map(person => ({ value: person.id, label: nameOf(person.id) })))
const targetId = computed(() => props.connection?.toPersonId ?? personId.value)
const visibleParents = (id: string) => props.connections.filter(item =>
  item.toPersonId === id && item.isParentage && item.fields.visibility === 'family' && activeOn(item.fields))
const parents = computed(() => {
  const eligible = visibleParents(props.anchorId).filter(item =>
    ['parent', 'biological-parent', 'adoptive-parent'].includes(item.fields.role))
  return [...new Map(eligible.filter(item => !eligible.some(other =>
    other.fromPersonId === item.fromPersonId && other.fields.role !== item.fields.role))
    .map(item => [item.fromPersonId, item])).values()]
})
const targetParentIds = computed(() => new Set(visibleParents(targetId.value).map(item => item.fromPersonId)))
const parentPreview = computed(() => [
  {
    kind: 'starting', name: nameOf(props.anchorId),
    parents: [...new Set(visibleParents(props.anchorId).map(item => item.fromPersonId))].map(id => ({ id, added: false })),
  },
  {
    kind: 'target',
    name: props.connection || source.value === 'existing' ? nameOf(targetId.value) || 'Person to link' : newPerson.firstName || 'New person',
    parents: [...targetParentIds.value].map(id => ({ id, added: false }))
      .concat(sharedParentIds.value.filter(id => !targetParentIds.value.has(id)).map(id => ({ id, added: true }))),
  },
])
const previewGroups = computed(() => plan.value ? [
  { label: 'Add', items: plan.value.add },
  { label: 'Update', items: plan.value.update },
  { label: 'Remove', items: plan.value.remove },
] : [])

function nameOf(id?: string | null) {
  if (id && id === plan.value?.personId) return plan.value.newPersonName ?? 'New person'
  const person = props.people.find(person => person.id === id)
  return person ? [person.firstName, person.lastName].filter(Boolean).join(' ') : ''
}

const draft = computed(() => JSON.stringify([source.value, direction.value, personId.value, fields, events.value, sharedParentIds.value, newPerson]))
watch(() => props.open, open => {
  if (!open) return
  const record = props.connection
  source.value = props.initialSource ?? 'existing'
  direction.value = props.initialDirection ?? 'other'
  personId.value = ''
  Object.assign(fields, {
    role: props.initialRole ?? 'parent', evidence: 'reported', visibility: 'family', side: 'neutral',
    term: '', languageCode: '', jurisdiction: '', context: '', source: '', startsOn: '', endsOn: '',
    partnershipType: 'unspecified', status: 'unspecified', recognition: '', events: null,
  }, record?.fields)
  events.value = record?.fields.events?.map(event => ({ ...event })) ?? []
  sharedParentIds.value = []
  Object.assign(newPerson, { firstName: '', lastName: '', birthDate: '', birthYear: '', birthDateDisplay: 'year',
    isLiving: true, isPrivate: false })
  plan.value = null
  prepared.value = null
  error.value = ''
  baseline.value = draft.value
})
watch(() => [fields.role, fields.evidence] as const, () => {
  if (fields.evidence === 'disputed') fields.visibility = 'research'
  else if (privateRole(fields.role) && fields.visibility === 'family') fields.visibility = 'private'
})
watch(() => fields.visibility, next => {
  newPerson.isPrivate = next !== 'family'
})
watch(draft, () => {
  plan.value = null
  prepared.value = null
  error.value = ''
})

function changeOpen(open: boolean) {
  if (busy.value) return
  if (!open && draft.value !== baseline.value && !window.confirm('Discard this relationship draft?')) return
  emit('update:open', open)
}

function payload(remove: boolean): ConnectionChange {
  const record = props.connection
  if (remove && record) return { connections: [], deleteConnectionId: record.id, deleteExpectedRevision: record.revision }
  const other = source.value === 'existing' ? personId.value : NEW_PERSON
  const first = symmetric.value || direction.value === 'anchor' ? props.anchorId : other
  const second = first === other ? props.anchorId : other
  const partnership = fields.role === 'partner'
  const change: ConnectionChange = {
    connections: [{
      fromPersonId: record?.fromPersonId ?? first,
      toPersonId: (record?.toPersonId ?? second) === NEW_PERSON ? null : record?.toPersonId ?? second,
      fields: {
        ...fields, side: parentageRole.value ? fields.side : 'neutral',
        partnershipType: partnership ? fields.partnershipType : null,
        recognition: partnership ? fields.recognition : null,
        status: fields.status && statusOptions.value.includes(fields.status) ? fields.status : null,
        events: partnership && events.value.length ? events.value.map(event => ({ ...event })) : null,
      },
      connectionId: record?.id, expectedRevision: record?.revision,
    }],
  }
  if (!record && source.value === 'new') {
    change.newPerson = { firstName: newPerson.firstName, lastName: newPerson.lastName,
      birthYear: newPerson.birthYear ? Number(newPerson.birthYear) : undefined,
      birthDate: newPerson.birthDate || undefined, birthDateDisplay: newPerson.birthDateDisplay,
      isLiving: newPerson.isLiving, isPrivate: newPerson.isPrivate }
  }
  if (fields.role === 'sibling' && (!record || record.fields.role === 'sibling')) {
    change.startingSiblingId = props.anchorId
    change.sharedParentIds = sharedParentIds.value.filter(id => !targetParentIds.value.has(id))
  }
  return change
}

function explain(err: unknown, fallback: string) {
  const response = err as { json?: { message?: string, errors?: Record<string, string[]> } }
  return response.json?.message ?? Object.values(response.json?.errors ?? {}).flat().at(0) ?? fallback
}

async function review(remove: boolean) {
  if (busy.value) return
  if (!props.connection && source.value === 'existing' && !personId.value) {
    error.value = 'Choose the person to link.'
    return
  }
  error.value = ''
  busy.value = true
  try {
    const original = draft.value
    const data = payload(remove)
    const id = crypto.randomUUID()
    const preview = await connectionApi.preview(id, data, props.treeId)
    if (draft.value !== original) return
    changeId.value = id
    prepared.value = { ...data, previewToken: preview.token }
    plan.value = preview
  } catch (err) {
    error.value = explain(err, 'The relationship could not be reviewed. Try again.')
  } finally {
    busy.value = false
  }
}

async function save() {
  if (!prepared.value || busy.value) return
  error.value = ''
  busy.value = true
  try {
    const receipt = await connectionApi.save(changeId.value, prepared.value, props.treeId)
    emit('saved', receipt)
    emit('update:open', false)
  } catch (err) {
    error.value = explain(err, 'The relationship could not be saved. Try again.')
    if ((err as { status?: number }).status === 409) {
      prepared.value = null
      plan.value = null
    }
  } finally {
    busy.value = false
  }
}
</script>

<style scoped>
.connection-editor { display: grid; gap: 18px; align-items: start; grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr); }
.editor-fields, .editor-section { display: grid; gap: 12px; min-width: 0; }
.editor-section { padding: 18px; border: 1px solid var(--portal-border); border-radius: 14px; background: var(--portal-panel); }
.editor-section h3 { margin: 0; font-weight: 650; font-size: 1.15rem; color: var(--portal-brand); }
.editor-description { color: var(--portal-muted); font-size: .875rem; }
.field-grid { display: grid; gap: 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.span-fields { grid-column: 1 / -1; }
.source-options, .participants, .event-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.source-options button, .participants span { border: 1px solid var(--portal-border); border-radius: 9px; padding: 7px 11px; color: var(--portal-brand); }
.source-options button[aria-pressed=true] { background: var(--portal-hover); border-color: var(--portal-brand); }
.shared-parents { display: grid; gap: 8px; border: 1px solid var(--portal-border); border-radius: 10px; padding: 12px; }
.shared-parents legend { color: var(--portal-brand); padding-inline: 5px; font-weight: 650; }
.check-row { display: flex; align-items: center; gap: 9px; padding: 7px; border-radius: 8px; }
.check-row:has(:checked) { background: var(--portal-hover); }
.check-row input { accent-color: var(--portal-brand); }
.check-row small, .preview-person small { display: block; color: var(--portal-muted); }
.preview { position: sticky; top: 0; background: var(--portal-hover); }
.preview-person { color: var(--portal-brand); }
.parent-preview { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.parent-preview-branch { display: grid; grid-template-rows: 1fr 14px auto; min-width: 0; text-align: center; overflow-wrap: anywhere; }
.parent-preview-people { display: grid; align-content: end; gap: 4px; font-size: .8rem; }
.parent-preview-people > span, .parent-preview-branch > strong { display: block; border: 1px solid var(--portal-border); border-radius: 7px; background: var(--portal-panel); padding: 4px 6px; }
.parent-preview-people .added { border-color: var(--portal-brand); color: var(--portal-brand); }
.parent-preview-people small { display: block; font-size: .7rem; color: var(--portal-muted); }
.parent-preview-branch > i { justify-self: center; height: 14px; border-left: 1px solid var(--portal-brand); }
.preview-group h4 { color: var(--portal-brand); margin-bottom: 8px; font-weight: 650; }
.preview-group ul { display: grid; gap: 8px; }
.preview-group li, .preview-simple { display: grid; grid-template-columns: 1fr; gap: 3px; padding: 10px 12px; border: 1px solid var(--portal-border); background: var(--portal-panel); border-radius: 10px; text-align: center; overflow-wrap: anywhere; }
.preview-link { display: flex; align-items: center; justify-content: center; gap: 6px; color: var(--portal-muted); font-size: .8rem; }
.preview-link i { width: 12px; height: 1px; background: var(--portal-brand); }
.preview-simple i { height: 14px; justify-self: center; border-left: 1px solid var(--portal-brand); }
.editor-error { color: var(--ui-error); overflow-wrap: anywhere; }
@media (max-width: 810px) {
  .connection-editor { grid-template-columns: 1fr; }
  .preview { position: static; }
}
@media (max-width: 450px) {
  .field-grid { grid-template-columns: 1fr; }
}
</style>
