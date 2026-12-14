
<template>
  <AppDialog v-model:open="open" title="Add a person" size="large" :busy="pending">
    <template #body>
      <form :id="formId" class="relative-sheet" @submit.prevent="submit">
        <div v-if="relativeTo" class="anchor">
          <UAvatar :src="relativeTo.profileImageUrl || totemImage(relativeTo.totemKey)" :alt="relativeTo.name" size="md" />
          <span>Adding a relative of <strong>{{ relativeTo.name }}</strong></span>
        </div>

        <div v-if="relativeTo" class="person-source" role="group" aria-label="Person source">
          <button type="button" class="chip" :aria-pressed="tab === 'new'" @click="changeTab('new')">New person</button>
          <button type="button" class="chip" :aria-pressed="tab === 'existing'" @click="changeTab('existing')">From this tree</button>
        </div>

        <details v-if="relativeTo" class="muted">
          <summary class="w-fit cursor-pointer font-semibold">How this works</summary>
          <p class="mt-2">Choose how this person relates to {{ relativeTo.name }}. You can add someone with an unknown name or link a person already in the tree.</p>
        </details>

        <div v-if="tab === 'new' && relativeTo" class="space-y-2">
          <div class="totem-choice">
            <UAvatar :src="totemImage(form.totemKey || relativeTo.totemKey)" alt="Totem" size="lg" />
            <div>
              <strong>Totem</strong>
              <p class="muted">{{ totemDescription }}</p>
            </div>
            <button type="button" class="text-button" :aria-expanded="showTotems" @click="showTotems = !showTotems">
              {{ showTotems ? 'Done' : 'Change' }}
            </button>
          </div>

          <div v-if="showTotems" class="choices" role="group" aria-label="Totem choices">
            <button type="button" class="chip" :aria-pressed="!form.totemKey" @click="form.totemKey = ''">
              Keep inherited totem
            </button>
            <button
              v-for="choice in totems"
              :key="choice.vernac"
              type="button"
              class="chip totem-chip"
              :aria-label="choice.englishName"
              :aria-pressed="form.totemKey === choice.vernac"
              @click="form.totemKey = choice.vernac"
            >
              <img v-if="totemImage(choice.vernac)" :src="totemImage(choice.vernac)" alt="" width="28" height="28" />
              <span>{{ choice.englishName }}</span>
            </button>
          </div>
        </div>

        <UFormField label="Relationship" :required="!!relativeTo">
          <USelectMenu
            v-if="relativeTo"
            v-model="form.relativeType"
            :items="relationships"
            value-key="value"
            placeholder="Choose a relationship"
            class="w-full"
          />
          <UInput v-else v-model="form.adminRelationship" placeholder="Enter the relationship" class="w-full" />
        </UFormField>

        <fieldset
          v-if="relativeTo && tab === 'new' && placeholderRole(form.relativeType) === 'Sibling'"
          class="lineage-side"
        >
          <legend>Which parent do they share?</legend>
          <p class="muted mb-2">Select the parent already connected to {{ relativeTo.name }}. This allows siblings to have different other parents.</p>
          <div class="choices">
            <button
              v-for="parent in sharedParentOptions"
              :key="parent.value"
              type="button"
              class="chip"
              :aria-pressed="form.parentId === parent.value"
              @click="selectSharedParent(parent)"
            >
              {{ parent.label }}
            </button>
          </div>
          <p v-if="!sharedParentOptions.length" class="muted">
            Add or link a parent to {{ relativeTo.name }} before adding a sibling.
          </p>
        </fieldset>

        <fieldset
          v-if="relativeTo && (form.relativeType === 'Parent' || (tab === 'existing' && form.relativeType && placeholderRole(form.relativeType) === 'Child'))"
          class="lineage-side"
        >
          <legend>Family side</legend>
          <div class="choices">
            <button
              v-for="side in sides"
              :key="side.value"
              type="button"
              class="chip"
              :aria-pressed="form.lineageSide === side.value"
              @click="form.lineageSide = form.lineageSide === side.value ? 'Neutral' : side.value"
            >
              {{ side.label }}
            </button>
          </div>
        </fieldset>

        <template v-if="tab === 'existing'">
          <UFormField label="Family member" required>
            <USelectMenu
              v-model="form.existingId"
              :items="personOptions"
              value-key="value"
              :loading="peopleLoading"
              placeholder="Search this tree"
              class="w-full"
            />
          </UFormField>
          <p v-if="!peopleLoading && !personOptions.length" class="muted">
            There are no other profiles to link.
          </p>
        </template>

        <template v-else>
          <div class="person-grid">
            <UFormField :label="relativeTo ? 'First name (optional)' : 'First name'" :required="!relativeTo">
              <UInput
                v-model="form.firstName"
                :placeholder="relativeTo ? 'Leave blank if unknown' : undefined"
                :required="!relativeTo"
                :maxlength="100"
                autocomplete="given-name"
                class="w-full"
              />
            </UFormField>

            <UFormField :label="relativeTo ? 'Surname (optional)' : 'Surname'" :required="!relativeTo">
              <UInput
                v-model="form.lastName"
                :required="!relativeTo"
                :maxlength="100"
                autocomplete="family-name"
                class="w-full"
              />
            </UFormField>

            <BirthDateFields
              v-model:date="form.birthDate"
              v-model:year="form.birthYear"
              v-model:display="form.birthDateDisplay"
              class="col-span-full"
            />

            <UFormField label="Life status">
              <USelect v-model="form.lifeStatus" :items="lifeOptions" class="w-full" />
            </UFormField>

            <p v-if="inferredGender" class="muted">
              Gender is set to <strong>{{ inferredGender }}</strong> for this relationship.
            </p>

            <UFormField v-else label="Gender (optional)">
              <USelect v-model="form.gender" :items="genders" class="w-full" />
            </UFormField>

            <UFormField v-if="!relativeTo" label="Totem (optional)">
              <UInput v-model="form.totemKey" placeholder="e.g. ndlovu" class="w-full" />
            </UFormField>
          </div>

          <p
            v-if="relativeTo && form.relativeType && !form.firstName.trim() && !form.lastName.trim()"
            class="muted"
          >
            This person will appear as
            <strong>Unknown {{ form.relativeType ? placeholderRole(form.relativeType) : 'Relative' }}</strong>.
            You can add their name later.
          </p>

          <button type="button" class="text-button" :aria-expanded="extra" @click="extra = !extra">
            {{ extra ? 'Hide extra details' : 'Add more details' }}
          </button>

          <div v-if="extra" class="person-grid">
            <ResidenceField v-model="form.historicalResidence" label="Birthplace" />
            <ResidenceField v-if="form.lifeStatus === 'Alive'" v-model="form.currentResidence" label="Living place" />

            <UFormField label="Race (optional)" help="Leave blank if you prefer not to say.">
              <UInput v-model="form.race" :maxlength="60" class="w-full" />
            </UFormField>

            <fieldset class="lineage-side">
              <legend>Royal lineage (optional)</legend>
              <div class="choices">
                <button
                  v-for="choice in royalOptions"
                  :key="choice.label"
                  type="button"
                  class="chip"
                  :aria-pressed="form.royal === choice.value"
                  @click="form.royal = choice.value"
                >
                  {{ choice.label }}
                </button>
              </div>
            </fieldset>

            <UFormField label="Email address (optional)" help="A verified email can help link their account to this tree.">
              <UInput v-model="form.email" type="email" autocomplete="email" class="w-full" />
            </UFormField>
          </div>
        </template>

        <fieldset
          v-if="relativeTo && (tab === 'existing' || placeholderRole(form.relativeType) === 'Parent')"
          class="lineage-side"
        >
          <legend>Parent connection</legend>
          <p class="muted mb-2">Choose how this parent is connected. This does not replace another parent already recorded.</p>
          <div class="choices">
            <button
              v-for="choice in bonds"
              :key="choice.label"
              type="button"
              class="chip"
              :aria-pressed="form.bond === choice.value"
              @click="form.bond = form.bond === choice.value ? null : choice.value"
            >
              {{ choice.label }}
            </button>
          </div>
        </fieldset>

        <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
      </form>
    </template>

    <template #footer>
      <UButton type="button" color="neutral" variant="ghost" :disabled="pending" @click="open = false">
        Cancel
      </UButton>
      <UButton
        type="submit"
        :form="formId"
        class="dialog-primary"
        :loading="pending"
        :disabled="pending || (!!relativeTo && !form.relativeType) || (tab === 'existing' && !form.existingId) || (tab === 'new' && relativeTo && placeholderRole(form.relativeType) === 'Sibling' && !form.parentId)"
      >
        {{ tab === 'existing' ? 'Link family member' : 'Add to tree' }}
      </UButton>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
import { computed, ref, toRef, useId, watch } from 'vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'
import type {
  RelativeTarget,
  RelativeType,
  RelationshipBond
} from '~/features/dashboard/tree/api/types'
import { completeResidence, type ResidenceValue } from '~/utils/residenceSearch'
import { builtInTotems, totemImage, type TotemChoice } from '~/utils/totemCatalog'
import { birthDatePayload, emptyBirthDate } from '~/utils/birthDate'

type Gender = 'Unknown' | 'Female' | 'Male' | 'Other'

type LookupOption<T> = {
  label: string
  value: T
}

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  treeId?: string
  relativeTo?: RelativeTarget
  initialRelationship?: RelativeType
}>()

const emit = defineEmits<{
  saved: [personId: string]
}>()

const formId = useId()
const tab = ref<'new' | 'existing'>('new')

const relationshipTypes: RelativeType[] = [
  'Parent', 'Mother', 'Father', 'Child', 'Son', 'Daughter',
  'Sibling', 'Brother', 'Sister', 'Partner', 'Spouse', 'Husband', 'Wife'
]

const relationshipOptions = useLookupOptions<RelativeType>(
  'relationships',
  relationshipTypes
)

const relationships = computed(() =>
  relationshipOptions.value.filter(
    (option: LookupOption<RelativeType>) =>
      relationshipTypes.includes(option.value)
  )
)

const sideOptions = useLookupOptions<'Neutral' | 'Maternal' | 'Paternal'>(
  'lineage-sides',
  ['Maternal', 'Paternal']
)

const sides = computed(() =>
  sideOptions.value.filter(
    (option: LookupOption<'Neutral' | 'Maternal' | 'Paternal'>) =>
      option.value !== 'Neutral'
  )
)

const lifeOptions = useLookupOptions<string>(
  'life-status',
  ['Alive', 'Deceased']
)

const genders = useLookupOptions<Gender>(
  'genders',
  ['Unknown', 'Female', 'Male', 'Other']
)

const bonds = useLookupOptions<RelationshipBond>('connections', [
  { label: 'By blood', value: 'blood' },
  { label: 'Adopted', value: 'adopted' },
  { label: 'Carries maternal surname', value: 'maternal-name' },
  { label: 'Prefer not to say', value: 'undisclosed' }
])

const royalChoices = useLookupOptions<string>(
  'royal-lineage',
  ['Unspecified', 'No', 'Yes']
)

const royalOptions = computed(() =>
  royalChoices.value.map(
    (option: LookupOption<string>) => ({
      label: option.label,
      value: option.value === 'Unspecified'
        ? null
        : option.value === 'Yes'
    })
  )
)

const totems = ref(builtInTotems)
const error = ref('')
const extra = ref(false)
const showTotems = ref(false)
const form = ref(newForm())

const { mutateAsync: addPerson, isPending: adding } =
  treeApiFactory.mutations.useAddPerson()

const treeId = toRef(props, 'treeId')

const { mutateAsync: linkPerson, isPending: linking } =
  treeApiFactory.mutations.useCreateRelationship(treeId)

const { data: people, isPending: peopleLoading } =
  treeApiFactory.queries.usePeople(
    computed(() => open.value && tab.value === 'existing'),
    treeId
  )

const pending = computed(() => adding.value || linking.value)

const impliedGender: Partial<Record<RelativeType, 'Female' | 'Male'>> = {
  Mother: 'Female',
  Daughter: 'Female',
  Sister: 'Female',
  Wife: 'Female',
  Father: 'Male',
  Son: 'Male',
  Brother: 'Male',
  Husband: 'Male'
}

const inferredGender = computed(() =>
  form.value.relativeType
    ? impliedGender[form.value.relativeType]
    : undefined
)

function placeholderRole(type?: RelativeType) {
  if (type === 'Mother' || type === 'Father') return 'Parent'
  if (type === 'Son' || type === 'Daughter') return 'Child'
  if (type === 'Brother' || type === 'Sister') return 'Sibling'
  if (type === 'Husband' || type === 'Wife' || type === 'Spouse') return 'Partner'
  return type ?? ''
}

const sharedParentOptions = computed(() => {
  const target = props.relativeTo
  if (!target) return []

  const options: {
    value: string
    label: string
    side: 'Maternal' | 'Paternal'
  }[] = []

  if (target.motherId) {
    options.push({
      value: target.motherId,
      label: 'Mother (maternal side)',
      side: 'Maternal'
    })
  }

  if (target.fatherId) {
    options.push({
      value: target.fatherId,
      label: 'Father (paternal side)',
      side: 'Paternal'
    })
  }

  return options
})

const personOptions = computed(() =>
  (people.value ?? [])
    .filter(person => person.id !== props.relativeTo?.id)
    .map(person => ({
      value: person.id,
      label: [person.firstName, person.lastName].filter(Boolean).join(' ')
    }))
)

const totemDescription = computed(() =>
  form.value.totemKey
    ? totems.value.find(
        totem => totem.vernac === form.value.totemKey
      )?.englishName ?? form.value.totemKey
    : props.relativeTo?.totemKey
      ? 'Inherited from ' + props.relativeTo.name
      : 'Choose a totem for this relative'
)

function newForm() {
  return {
    ...emptyBirthDate(),
    firstName: '',
    lastName: '',
    email: '',
    adminRelationship: 'Parent',
    totemKey: '',
    relativeType: props.initialRelationship as RelativeType | undefined,
    gender: 'Unknown' as Gender,
    lifeStatus: 'Alive',
    lineageSide: suggestedSide(props.initialRelationship),
    race: '',
    royal: null as boolean | null,
    bond: null as RelationshipBond | null,
    currentResidence: null as ResidenceValue | null,
    historicalResidence: null as ResidenceValue | null,
    existingId: undefined as string | undefined,
    parentId: undefined as string | undefined
  }
}

function selectSharedParent(parent: {
  value: string
  side: 'Maternal' | 'Paternal'
}) {
  form.value.parentId = parent.value
  form.value.lineageSide = parent.side
}

watch(open, isOpen => {
  if (!isOpen) return

  tab.value = 'new'
  form.value = newForm()
  extra.value = false
  showTotems.value = false
  error.value = ''

  const onlyParent =
    sharedParentOptions.value.length === 1
      ? sharedParentOptions.value[0]
      : undefined

  if (placeholderRole(form.value.relativeType) === 'Sibling' && onlyParent) {
    selectSharedParent(onlyParent)
  }
})

function suggestedSide(type?: RelativeType): 'Neutral' | 'Maternal' | 'Paternal' {
  return type === 'Parent' && props.relativeTo?.motherId
    ? 'Paternal'
    : type === 'Parent' && props.relativeTo?.fatherId
      ? 'Maternal'
      : 'Neutral'
}

watch(() => form.value.relativeType, type => {
  form.value.lineageSide = suggestedSide(type)

  if (placeholderRole(type) === 'Sibling') {
    const onlyParent =
      sharedParentOptions.value.length === 1
        ? sharedParentOptions.value[0]
        : undefined

    if (onlyParent) {
      selectSharedParent(onlyParent)
    } else if (
      !sharedParentOptions.value.some(
        parent => parent.value === form.value.parentId
      )
    ) {
      form.value.parentId = undefined
    }
  } else {
    form.value.parentId = undefined
  }
})

watch(showTotems, async visible => {
  if (!visible) return

  totems.value = await $fetch<TotemChoice[]>('/api/totems', {
    query: { treeId: props.treeId }
  }).catch(() => builtInTotems)
})

function changeTab(next: 'new' | 'existing') {
  tab.value = next
  error.value = ''
}

async function submit() {
  if (pending.value) return

  error.value = ''

  const details = form.value
  const target = props.relativeTo

  const currentResidence =
    details.lifeStatus === 'Alive'
      ? details.currentResidence
      : null

  if (target && !details.relativeType) return

  if (
    tab.value === 'new' &&
    target &&
    placeholderRole(details.relativeType) === 'Sibling' &&
    !details.parentId
  ) {
    error.value =
      'Select whether this sibling shares the mother or father already linked to this person.'
    return
  }

  if (
    tab.value === 'new' &&
    (!completeResidence(currentResidence) ||
      !completeResidence(details.historicalResidence))
  ) {
    error.value = 'Choose a suggested location or enter its city or town.'
    return
  }

  try {
    if (
      tab.value === 'existing' &&
      target &&
      details.existingId &&
      details.relativeType
    ) {
      const group = placeholderRole(details.relativeType)
      const incomingParent = group === 'Parent'
      const outgoingParent = group === 'Child'

      if (
        outgoingParent &&
        details.lineageSide === 'Neutral' &&
        target.gender !== 'Male' &&
        target.gender !== 'Female'
      ) {
        error.value = 'Choose the family side to link an existing child.'
        return
      }

      await linkPerson({
        person1Id: incomingParent ? details.existingId : target.id,
        person2Id: incomingParent ? target.id : details.existingId,
        relationshipType: outgoingParent ? 'Parent' : details.relativeType,
        lineageSide: details.lineageSide,
        bond: details.bond,
        languageCode: 'en',
        customTerm: null,
        anniversaryDate: null
      })

      emit('saved', details.existingId)
    } else {
      const saved = await addPerson({
        treeId: props.treeId,
        targetPersonId: target?.id,
        parentId:
          target && placeholderRole(details.relativeType) === 'Sibling'
            ? details.parentId
            : undefined,
        firstName: details.firstName.trim(),
        lastName: details.lastName.trim(),
        relationType: target
          ? details.relativeType
          : details.adminRelationship.trim(),
        ...birthDatePayload(details),
        gender:
          inferredGender.value ||
          (details.gender === 'Unknown' ? undefined : details.gender),
        email: details.email.trim().toLowerCase() || undefined,
        totemKey: details.totemKey || undefined,
        inheritTotem: !!target && !details.totemKey,
        isLiving: details.lifeStatus === 'Alive',
        lineageSide: details.lineageSide,
        bond: details.bond,
        race: details.race.trim() || null,
        isRoyalLineage: details.royal,
        currentResidence,
        historicalResidence: details.historicalResidence
      })

      emit('saved', saved.id)
    }

    open.value = false
  } catch (exception) {
    const failure = exception as {
      json?: {
        message?: string
        errors?: Record<string, string[]>
      }
      data?: {
        message?: string
      }
      status?: number
    }

    error.value =
      failure.json?.message ||
      failure.data?.message ||
      Object.values(failure.json?.errors ?? {}).flat()[0] ||
      (failure.status === 403
        ? 'Your account cannot edit this tree.'
        : 'We couldn’t save this family member. Please try again.')
  }
}
</script>

<style scoped>
.relative-sheet {
  display: grid;
  gap: 1rem;
  font-size: .875rem;
}

.anchor,
.totem-choice,
.choices {
  display: flex;
  align-items: center;
  gap: .55rem;
  flex-wrap: wrap;
}

.anchor {
  padding: .65rem .75rem;
  border: 1px solid var(--portal-border);
  border-radius: .8rem;
  background: var(--portal-hover);
}

.person-source {
  display: flex;
  flex-wrap: wrap;
  gap: .25rem;
  justify-self: start;
  padding: .2rem;
  border: 1px solid var(--portal-border);
  border-radius: 999px;
  background: var(--portal-hover);
}

.person-source .chip {
  border-color: transparent;
}

.person-source .chip[aria-pressed='true'] {
  background: var(--portal-sidebar);
  border-color: var(--portal-border);
  box-shadow: 0 1px 3px #47321918;
}

.choices {
  row-gap: .4rem;
}

.chip {
  padding: .45rem .7rem;
  border-radius: 1.5rem;
  border: 1px solid var(--portal-border, #ddcfb9);
  font-weight: 560;
}

.chip[aria-pressed='true'] {
  border-color: #b8431a;
  background: var(--portal-active, #ffede5);
  color: var(--portal-accent, #8a2e0f);
}

.chip:disabled {
  opacity: .45;
}

.totem-chip {
  display: inline-flex;
  align-items: center;
  gap: .25rem;
}

.person-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .85rem;
}

.lineage-side legend {
  font-weight: 650;
  margin-bottom: .35rem;
}

.muted {
  color: var(--portal-muted, #6b5d43);
}

.text-button {
  color: var(--portal-accent, #9e380f);
  text-decoration: underline;
  justify-self: start;
}

@media (max-width: 500px) {
  .person-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
