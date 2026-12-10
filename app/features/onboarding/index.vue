<template>
  <section class="onboarding">
    <p v-if="loading" role="status">Loading your signup details…</p>
    <div v-else-if="loadError" role="alert" class="space-y-4">
      <p>{{ loadError }}</p>
      <UButton color="neutral" variant="outline" @click="load">Try again</UButton>
    </div>
    <form v-else-if="step === 2" class="space-y-4" @submit.prevent="continueProfile">
      <h1>What should we put on the first leaf?</h1>
      <p>Use the name your family knows you by.</p>
      <FirstLeafFields v-model="leaf" />
      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <div class="form-actions"><UButton type="submit" class="primary">Continue</UButton></div>
    </form>
    <form v-else-if="step === 3" class="space-y-4" @submit.prevent="step = 4">
      <h1>Choose your tribe and clan</h1>
      <p>Add the names and totem your family uses. You can fill these in later.</p>
      <fieldset class="space-y-2">
        <legend>Tribe (optional)</legend>
        <div class="choices">
          <button v-for="name in tribes" :key="name" type="button" class="chip" :aria-pressed="tribe === name"
            @click="tribe = tribe === name ? '' : name">{{ name }}</button>
        </div>
      </fieldset>
      <UFormField v-if="tribe === 'Other'" label="Tribe name">
        <UInput v-model="otherTribe" :maxlength="120" class="w-full" />
      </UFormField>
      <div class="grid gap-3 sm:grid-cols-2">
        <UFormField label="Clan name (optional)"><UInput v-model="clanName" :maxlength="120" class="w-full" /></UFormField>
        <UFormField label="Praise name (optional)"><UInput v-model="praiseName" :maxlength="250" class="w-full" /></UFormField>
      </div>
      <fieldset class="space-y-2">
        <legend>Family totem (optional)</legend>
        <div class="totem-grid">
          <button v-for="item in totems" :key="item.vernac" type="button" class="totem-option"
            :aria-pressed="selectedTotem?.vernac === item.vernac" @click="toggleTotem(item)">
            <img v-if="totemImage(item.vernac)" :src="totemImage(item.vernac)" alt="" width="44" height="44" />
            <span>{{ item.englishName }}</span>
          </button>
        </div>
      </fieldset>
      <button type="button" class="text-button" :aria-expanded="showRequest" @click="showRequest = !showRequest">Request a missing tribe, clan or totem</button>
      <div v-if="showRequest" class="space-y-2">
        <UFormField label="What should be added?"><UTextarea v-model="requestText" :maxlength="500" class="w-full" /></UFormField>
        <UButton type="button" color="neutral" variant="outline" :loading="sendingRequest" :disabled="!requestText.trim()" @click="requestOption">Send request</UButton>
        <p v-if="requestStatus" role="status">{{ requestStatus }}</p>
      </div>
      <div class="form-actions">
        <UButton color="neutral" variant="ghost" type="button" @click="step = 2">Back</UButton>
        <UButton v-if="!tribe && !clanName && !praiseName && !selectedTotem" type="button" color="neutral" variant="ghost" @click="step = 4">Skip for now</UButton>
        <UButton type="submit" class="primary">Continue</UButton>
      </div>
    </form>
    <div v-else class="confirmation">
      <img v-if="selectedTotem && totemImage(selectedTotem.vernac)" :src="totemImage(selectedTotem.vernac)" alt=""
        width="96" height="96" class="confirmation-totem" />
      <h1>{{ leaf.firstName }} {{ leaf.lastName }}</h1>
      <p v-if="identity">{{ identity }}</p>
      <p v-if="praiseName.trim()" class="praise">{{ praiseName.trim() }}</p>
      <p v-if="!finished">Save your first leaf to begin your family tree.</p>
      <p v-if="error" role="alert" class="error">{{ error }}</p>
      <div class="form-actions">
        <UButton v-if="!finished" color="neutral" variant="ghost" :disabled="saving" @click="step = 3; error = ''">Back</UButton>
        <UButton v-if="!finished" :loading="saving" class="primary" @click="finish">Create your tree</UButton>
        <UButton v-else :to="{ path: '/dashboard', query: { welcome: '1' } }" class="primary">Open dashboard</UButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { birthDatePayload, type BirthDateDisplay } from '~/utils/birthDate'
import { computed, onMounted, ref } from 'vue'
import { clearLeafDraft, emptyLeaf, readLeafDraft, saveLeafDraft } from './draft'
import FirstLeafFields from './FirstLeafFields.vue'
import { completeResidence, residenceLabel, type ResidenceValue } from '~/utils/residenceSearch'
import { builtInTotems, totemImage, type TotemChoice } from '~/utils/totemCatalog'

interface OnboardingStatus {
  userId: string
  email: string
  firstName: string
  lastName: string
  requiresOnboarding: boolean
  awaitingApproval?: boolean
  birthYear?: number | null
  birthDate?: string | null
  birthDateDisplay?: BirthDateDisplay | null
  additionalName?: string | null
  birthplace?: ResidenceValue | null
}

const tribes = ['Zulu', 'Xhosa', 'Sotho', 'Pedi / Northern Sotho', 'Tswana', 'Ndebele', 'Swati', 'Xistonga / Tsonga', 'Venda', 'Other']
const route = useRoute()
const step = useState('registration-step', () => 2)
step.value = 2
const totems = ref(builtInTotems)
const loading = ref(true)
const loadError = ref('')
const saving = ref(false)
const finished = ref(false)
const error = ref('')
const showRequest = ref(false)
const requestText = ref('')
const requestStatus = ref('')
const sendingRequest = ref(false)
const account = ref<OnboardingStatus>()
const leaf = ref(emptyLeaf())
const tribe = ref('')
const otherTribe = ref('')
const clanName = ref('')
const praiseName = ref('')
const selectedTotem = ref<TotemChoice>()
const identity = computed(() => [clanName.value.trim(), selectedTotem.value?.englishName].filter(Boolean).join(' · '))

async function load() {
  loading.value = true
  loadError.value = ''
  try {
    const status = await $fetch<OnboardingStatus>('/api/totems/onboarding')
    if (status.awaitingApproval) {
      await navigateTo({ path: '/auth/login', query: { error: 'InvitationPendingApproval' } }, { replace: true })
      return
    }
    if (!status.requiresOnboarding) {
      clearLeafDraft()
      await navigateTo('/dashboard', { replace: true })
      return
    }
    account.value = status
    const draft = readLeafDraft(status.email)
    leaf.value = draft ?? {
      firstName: status.firstName ?? '', lastName: status.lastName ?? '', additionalName: status.additionalName ?? '',
      birthplace: status.birthplace ?? null, birthYear: status.birthYear?.toString() ?? '',
      birthDate: status.birthDate?.slice(0, 10) ?? '',
      birthDateDisplay: status.birthDate ? status.birthDateDisplay ?? 'full' : 'full',
    }
    if (draft && route.query.step === 'heritage') step.value = 3
    const catalogue = await $fetch<TotemChoice[]>('/api/totems').catch(() => [])
    if (catalogue.length) totems.value = catalogue
  } catch (exception) {
    if ((exception as { status?: number }).status === 401) {
      await navigateTo('/auth/login', { replace: true })
      return
    }
    loadError.value = 'We couldn’t load your signup details. Please try again.'
  } finally {
    loading.value = false
  }
}

function continueProfile() {
  error.value = ''
  if (!leaf.value.firstName.trim() || !leaf.value.lastName.trim()) {
    error.value = 'Enter your first name and surname.'
    return
  }
  if (!completeResidence(leaf.value.birthplace)) {
    error.value = 'Choose a birthplace or enter its city or town.'
    return
  }
  if (account.value) saveLeafDraft(account.value.email, leaf.value)
  step.value = 3
}

function toggleTotem(totem: TotemChoice) {
  selectedTotem.value = selectedTotem.value?.vernac === totem.vernac ? undefined : totem
}

async function requestOption() {
  if (sendingRequest.value || !requestText.value.trim()) return
  sendingRequest.value = true
  try {
    await $fetch('/api/support', { method: 'POST', body: { category: 'family-heritage', subject: 'Request a tribe, clan or totem', message: requestText.value.trim() } })
    requestStatus.value = 'Request sent.'
    requestText.value = ''
  } catch {
    requestStatus.value = 'We couldn’t send the request. Please try again.'
  } finally {
    sendingRequest.value = false
  }
}

async function finish() {
  if (saving.value || finished.value) return
  saving.value = true
  error.value = ''
  try {
    const result = await $fetch<{ treeId: string; personId: string }>('/api/totems/onboarding', {
      method: 'POST',
      body: {
        firstName: leaf.value.firstName.trim(), lastName: leaf.value.lastName.trim(),
        additionalName: leaf.value.additionalName.trim() || null,
        bornIn: residenceLabel(leaf.value.birthplace) || null, birthplace: leaf.value.birthplace,
        ...birthDatePayload(leaf.value),
        tribe: (tribe.value === 'Other' ? otherTribe.value.trim() : tribe.value) || null,
        clanName: clanName.value.trim() || null, praiseName: praiseName.value.trim() || null,
        totemId: selectedTotem.value?.id ?? null, totemKey: selectedTotem.value?.vernac ?? null,
      },
    })
    if (!result.treeId || !result.personId) throw new Error('Incomplete tree response')
    finished.value = true
    clearLeafDraft()
  } catch (exception) {
    const failure = exception as { data?: { message?: string; destination?: string } }
    if (failure.data?.destination === '/dashboard') {
      clearLeafDraft()
      await navigateTo('/dashboard', { replace: true })
      return
    }
    error.value = failure.data?.message ?? 'We couldn’t save your tree. Please try again.'
  } finally {
    saving.value = false
  }
}
onMounted(load)
</script>

<style scoped>
.onboarding h1 { font-size: clamp(1.75rem,3vw,2.6rem); font-weight: 750; letter-spacing: -.04em; line-height: 1.08; }
.onboarding p { color: #5c4b36; line-height: 1.5; }
.onboarding legend { font-weight: 650; font-size: .9rem; }
.choices,.form-actions { display: flex; flex-wrap: wrap; gap: .5rem; }
.form-actions { justify-content: space-between; padding-top: .45rem; }
.chip,.totem-option { padding: .4rem .65rem; border: 1px solid #dbcdb8; border-radius: 1.25rem; font-size: .8rem; }
.chip[aria-pressed='true'],.totem-option[aria-pressed='true'] { border-color: #b8431a; color: #8a2e0f; background: #ffede5; }
.totem-grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(4.8rem,1fr)); gap: .45rem; }
.totem-option { display: grid; gap: .25rem; justify-items: center; align-content: center; }
.text-button { text-decoration: underline; color: #9e380f; font-size: .875rem; }
.primary { background: #b8431a; color: #fff; border-radius: 2rem; padding: .65rem 1.15rem; }
.primary:hover { background: #8a2e0f; }
.error { color: #9f241d !important; }
.confirmation { display: grid; gap: 1rem; justify-items: center; padding: 2rem clamp(1rem,3vw,2.5rem); border: 1px solid #e8ded0; border-radius: 1.5rem; text-align: center; background: linear-gradient(#fff,#f8f5ed); }
.confirmation-totem { border-radius: 50%; outline: 3px solid #b8431a; outline-offset: 4px; margin: .5rem; }
.praise { width: 100%; padding: 1rem; border-radius: .75rem; background: #eee7da; font-weight: 650; }
</style>
