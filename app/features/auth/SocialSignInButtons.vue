<template>
  <div v-if="available.length || appleUnavailable || errorMessage" class="w-full">
    <p v-if="errorMessage" role="alert" class="mb-3 text-sm text-red-600">
      {{ errorMessage }}
    </p>

    <div class="space-y-2.5">
      <UButton
        v-for="provider in available"
        :key="provider"
        :href="signupBlocked ? undefined : signInUrl(provider)"
        :disabled="signupBlocked"
        :label="`${action} with ${provider}`"
        external
        color="neutral"
        variant="outline"
        class="w-full flex justify-center py-2.5 gap-x-2 text-[#414651]"
      >
        <template #leading>
          <img :src="`/images/${provider.toLowerCase()}-icon.svg`" alt="" class="w-5 h-5" />
        </template>
      </UButton>

      <UAlert
        v-if="appleUnavailable"
        role="status"
        color="neutral"
        variant="subtle"
        :class="{ 'mb-4': separator && !available.length }"
        :title="`${action} with Apple is currently unavailable`"
        :description="available.length ? `Continue with ${alternatives}.` : undefined"
      >
        <template #leading>
          <Info :size="20" aria-hidden="true" class="shrink-0 text-[#6B2F0E]" />
        </template>
      </UAlert>
    </div>

    <USeparator v-if="separator && available.length" label="OR" class="my-7.5 text-[#535862]" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Info } from 'lucide-vue-next'
import { useAsyncData, useRoute } from '#imports'
import useWretch from '~/composables/use-wretch'

const props = defineProps<{
  mode: 'signup' | 'login'; separator?: boolean; invitedEmail?: string;
  signupBlocked?: boolean; consentVersion?: string;
}>()
const route = useRoute()
const providers = ['Google', 'Facebook', 'Apple'] as const
type Provider = typeof providers[number]

const { data, status } = useAsyncData('external-providers', () =>
  useWretch('base').url('/api/auth/external-providers').get().json<Provider[]>(),
  { server: false },
)
const available = computed(() => providers.filter(provider => data.value?.includes(provider)))
const action = computed(() => props.mode === 'signup' ? 'Sign up' : 'Sign in')
const appleUnavailable = computed(() =>
  status.value === 'success' && Array.isArray(data.value) && !available.value.includes('Apple'),
)
const alternatives = computed(() => available.value.join(' or '))

const errors: Record<string, string> = {
  ProviderUnavailable: 'This sign-in option is currently unavailable. Choose another option or use your email.',
  ExternalLoginCancelled: 'Sign-in was cancelled. You can try again or use your email.',
  ExternalLoginFailed: 'We couldn’t complete sign-in. Please try again or use your email.',
  EmailNotProvided: 'Your provider did not share an email address. Allow email access and try again, or sign up with email.',
  ExistingAccount: 'A Family iD account already uses this email. Sign in using the method you used to create it.',
  NoLinkedAccount: 'Open Sign up to create a Family iD account with this provider.',
  InvalidInvitation: 'Open the signup link from your family invitation and try again.',
  InvitationEmailMismatch: 'Use the email signup form with the address on your family invitation.',
  InvitationUnavailable: 'Contact your family administrator for a current signup link.',
  EmailVerificationUnavailable: 'We couldn’t send a verification code. Please try again later.',
  VerificationAlreadySent: 'A verification code was recently sent. Please wait a minute before trying again.',
  VerificationExpired: 'Your verification session expired. Start again to get a new code.',
  AccountLocked: 'Your account is temporarily locked. Please try again later.',
  LoginNotAllowed: 'Please verify your Family iD email address before signing in.',
  TwoFactorRequired: 'Use your existing Family iD sign-in method to complete two-factor authentication.',
  InvitationPendingApproval: 'Your family invitation is awaiting approval from your family administrator.',
  PolicyRequired: 'Review and accept the current signup policies, then try again.',
  PersonMatchAmbiguous: 'Your email matches a family record that needs review. Contact your family administrator.',
  MembershipLinkFailed: 'We couldn’t link your family membership. Contact your family administrator.',
  EmailConfirmationFailed: 'We couldn’t verify your email address. Please try again.',
  UserCreationFailed: 'We couldn’t create your account. Please try again.',
  ExternalLoginLinkFailed: 'We couldn’t link this sign-in provider. Please try again.',
}

const errorMessage = computed(() => {
  const code = route.query.error
  return typeof code === 'string' && Object.hasOwn(errors, code) ? errors[code] : ''
})

function signInUrl(provider: Provider) {
  const query = new URLSearchParams({ provider, returnUrl: `/auth/${props.mode}` })
  if (props.mode === 'signup' && props.invitedEmail) query.set('invitedEmail', props.invitedEmail)
  if (props.mode === 'signup' && props.consentVersion) query.set('acceptedPolicyVersion', props.consentVersion)
  return `/api/auth/external-login?${query}`
}
</script>
