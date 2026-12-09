<template>
  <main class="min-h-screen flex items-center justify-center p-5">
    <div class="w-full max-w-sm space-y-5">
      <img src="/images/Vector.svg" alt="" class="w-10" />
      <h1 class="text-3xl font-semibold text-[#181D27]">
        {{ pending?.requiresCode ? 'Verify your email' : 'Finish creating your account' }}
      </h1>

      <p v-if="status === 'pending'" role="status" class="text-[#535862]">Loading signup details…</p>
      <p v-else-if="!pending" role="alert" class="text-[#535862]">
        This signup session is unavailable. Return to signup to start again.
      </p>
      <p v-else-if="pending.requiresCode" class="text-[#535862]">
        Enter the six-digit code we sent to your email address.
      </p>

      <form v-if="pending" action="/api/auth/external-login/verify-email" method="post" class="space-y-4">
        <input v-if="pending.requestToken" type="hidden" name="__RequestVerificationToken" :value="pending.requestToken" />
        <div v-if="pending.requiresFirstName">
          <label for="social-first-name" class="block text-sm mb-1.5 text-[#414651]">First name</label>
          <UInput
            id="social-first-name"
            name="firstName"
            autocomplete="given-name"
            maxlength="100"
            size="xl"
            required
            class="w-full"
          />
        </div>
        <div v-if="pending.requiresLastName">
          <label for="social-last-name" class="block text-sm mb-1.5 text-[#414651]">Surname</label>
          <UInput
            id="social-last-name"
            name="lastName"
            autocomplete="family-name"
            maxlength="100"
            size="xl"
            required
            class="w-full"
          />
        </div>
        <div v-if="pending.requiresCode">
          <label for="social-email-code" class="block text-sm mb-1.5 text-[#414651]">Verification code</label>
          <UInput
            id="social-email-code"
            name="code"
            inputmode="numeric"
            autocomplete="one-time-code"
            pattern="[0-9]{6}"
            maxlength="6"
            size="xl"
            required
            class="w-full"
          />
        </div>
        <p v-if="errorMessage" role="alert" class="text-sm text-red-600">
          {{ errorMessage }}
        </p>
        <UButton type="submit" class="w-full justify-center bg-[#E74B0C] hover:bg-[#cf4209] text-white py-2.5">
          {{ pending.requiresCode ? 'Verify email' : 'Create account' }}
        </UButton>
      </form>

      <NuxtLink :to="pending?.returnPath ?? '/auth/signup'" class="block text-sm text-[#E74B0C] hover:underline">
        Back to sign up
      </NuxtLink>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAsyncData, useRoute } from '#imports'
import useWretch from '~/composables/use-wretch'

const route = useRoute()

interface PendingSocialSignup {
  requiresCode: boolean
  requiresFirstName: boolean
  requiresLastName: boolean
  returnPath: string
  requestToken: string | null
}

const { data: pending, status } = useAsyncData('pending-social-signup', async (): Promise<PendingSocialSignup> => {
  try {
    return await useWretch('base').url('/api/auth/external-login/pending').get().json<PendingSocialSignup>()
  } catch (error) {
    if ((error as { status?: number }).status !== 404) throw error

    // The previous API accepts the code form during the independent frontend rollout.
    return {
      requiresCode: true,
      requiresFirstName: false,
      requiresLastName: false,
      returnPath: '/auth/signup',
      requestToken: null,
    }
  }
}, { server: false })

const errors: Record<string, string> = {
  InvalidVerificationCode: 'That code didn’t match. Check your email and try again.',
  NameRequired: 'Enter your first name and surname to finish creating your account.',
}

const errorMessage = computed(() => {
  const code = route.query.error
  return typeof code === 'string' && Object.hasOwn(errors, code) ? errors[code] : ''
})
</script>
