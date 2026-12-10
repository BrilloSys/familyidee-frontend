<template>
  <section class="signup">
    <template v-if="step === 1">
      <h1 class="welcome">Carry your people <em>forward.</em></h1>
      <p>Start a private family tree and keep the names, places and stories your family wants to pass on.</p>
      <div class="actions">
        <UButton class="primary" @click="step = 2">Begin your tree</UButton>
        <UButton color="neutral" variant="ghost" @click="showTour = true">Take a quick tour</UButton>
      </div>
      <FamilyGuide v-model:open="showTour" preview @action="step = 2" />
    </template>
    <template v-else>
      <h1>{{ invitedEmail ? 'Join your family tree' : 'What should we put on the first leaf?' }}</h1>
      <p>{{ invitedEmail ? 'Use the email address on your approved family invitation.' : 'Use the name your family knows you by.' }}</p>
      <div v-if="policy" class="consent">
        <input id="signup-consent" v-model="accepted" type="checkbox" />
        <label for="signup-consent">I have read and agree to the
          <a :href="policy.privacyUrl" target="_blank" rel="noopener noreferrer">POPIA Notice</a>,
          <a :href="policy.termsUrl" target="_blank" rel="noopener noreferrer">Terms of Service</a> and
          <a :href="policy.usageUrl" target="_blank" rel="noopener noreferrer">Usage Policy</a>.
        </label>
      </div>
      <SocialSignInButtons mode="signup" :invited-email="invitedEmail" :signup-blocked="consentRequired || policyPending"
        :consent-version="accepted ? policy?.version : undefined" separator />
      <form class="space-y-3" @submit.prevent="register">
        <FirstLeafFields v-model="leaf" :names-only="!!invitedEmail" />
        <UFormField label="Email" required>
          <UInput v-model="email" required type="email" :readonly="!!invitedEmail" autocomplete="email" class="w-full" />
        </UFormField>
        <UFormField label="Password" required>
          <UInput v-model="password" required :type="showPassword ? 'text' : 'password'" :minlength="8"
            autocomplete="new-password" class="w-full">
            <template #trailing>
              <button type="button" class="show-password" @click="showPassword = !showPassword">{{ showPassword ? 'Hide' : 'Show' }}</button>
            </template>
          </UInput>
        </UFormField>
        <UFormField label="Phone number (optional)">
          <UInput v-model="phoneNumber" type="tel" autocomplete="tel" class="w-full" />
        </UFormField>
        <p v-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
        <div class="actions">
          <UButton v-if="!invitedEmail" color="neutral" variant="ghost" type="button" @click="back">Back</UButton>
          <UButton type="submit" class="primary" :loading="pending" :disabled="pending || consentRequired || policyPending">Continue with email</UButton>
        </div>
      </form>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import SocialSignInButtons from '../SocialSignInButtons.vue'
import FirstLeafFields from '~/features/onboarding/FirstLeafFields.vue'
import { clearLeafDraft, emptyLeaf, readLeafDraft, saveLeafDraft } from '~/features/onboarding/draft'
import { completeResidence } from '~/utils/residenceSearch'

interface SignupPolicy { version: string; privacyUrl: string; termsUrl: string; usageUrl: string }

const route = useRoute()
const invitedEmail = computed(() => route.query.invited === 'true' && typeof route.query.email === 'string' ? route.query.email : undefined)
const step = useState('registration-step', () => 1)
step.value = invitedEmail.value || route.query.error || route.query.step === 'profile' ? 2 : 1
const showTour = ref(false)
const email = ref(invitedEmail.value ?? (typeof route.query.email === 'string' ? route.query.email : ''))
const leaf = ref(import.meta.client && email.value ? readLeafDraft(email.value) ?? emptyLeaf() : emptyLeaf())
const phoneNumber = ref('')
const password = ref('')
const showPassword = ref(false)
const error = ref('')
const pending = ref(false)
const developmentCode = useState<string | null>('registration-development-code', () => null)
const accepted = ref(false)
const { data, pending: policyPending, refresh: refreshPolicy } = useAsyncData('signup-policy',
  () => $fetch<{ policy: SignupPolicy | null }>('/api/auth/signup-policy'),
  { default: () => ({ policy: null }), server: false })
const policy = computed(() => data.value?.policy)
const consentRequired = computed(() => !!policy.value && !accepted.value)

function back() {
  clearLeafDraft()
  password.value = ''
  error.value = ''
  step.value = 1
}

async function register() {
  if (pending.value || consentRequired.value) return
  error.value = ''
  if (!completeResidence(leaf.value.birthplace)) {
    error.value = 'Select a birthplace suggestion or enter its city or town.'
    return
  }

  pending.value = true
  try {
    const answer = await $fetch<{ email: string; devCode?: string | null }>('/api/auth/register', {
      method: 'POST',
      body: {
        email: email.value.trim(), password: password.value, phoneNumber: phoneNumber.value.trim() || null,
        firstName: leaf.value.firstName.trim(), lastName: leaf.value.lastName.trim(),
        acceptedTerms: accepted.value, acceptedPolicyVersion: accepted.value ? policy.value?.version : undefined,
      },
    })
    password.value = ''
    developmentCode.value = answer.devCode ?? null
    if (!invitedEmail.value) saveLeafDraft(answer.email, leaf.value)
    await navigateTo({ path: '/auth/verify-registration', query: { email: answer.email, invited: invitedEmail.value ? 'true' : undefined } })
  } catch (exception) {
    const failure = exception as { data?: { message?: string; errors?: Record<string, string[]>; code?: string } }
    if (failure.data?.code === 'PolicyRequired') {
      accepted.value = false
      await refreshPolicy()
    }
    error.value = failure.data?.message ?? Object.values(failure.data?.errors ?? {}).flat()[0] ?? 'We couldn’t start your signup. Please try again.'
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.signup h1 { font-weight: 750; font-size: clamp(1.75rem, 3vw, 2.6rem); line-height: 1.1; letter-spacing: -.045em; }
.signup h1.welcome { font-size: clamp(2.4rem, 5vw, 4.45rem); max-width: 11ch; }
.welcome em { color: var(--registration-accent, #b8431a); }
.signup > p { margin: .75rem 0 1.55rem; line-height: 1.55; color: #5c4b36; }
.actions { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; padding-top: .5rem; }
.primary { border-radius: 2rem; padding: .65rem 1.15rem; color: #fff; background: #b8431a; }
.primary:hover { background: #8a2e0f; }
.consent { display: flex; gap: .6rem; align-items: flex-start; margin-bottom: .85rem; font-size: .875rem; }
.consent input { accent-color: #b8431a; margin-top: .25rem; }
.consent a, .show-password { color: #9e380f; text-decoration: underline; }
</style>
