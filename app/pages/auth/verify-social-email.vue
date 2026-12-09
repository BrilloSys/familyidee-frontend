<template>
  <main class="min-h-screen flex items-center justify-center p-5">
    <div class="w-full max-w-sm space-y-5">
      <img src="/images/Vector.svg" alt="" class="w-10" />
      <h1 class="text-3xl font-semibold text-[#181D27]">Verify your email</h1>
      <p class="text-[#535862]">Enter the six-digit code we sent to your email address to finish signing in.</p>

      <form action="/api/auth/external-login/verify-email" method="post" class="space-y-4">
        <div>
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
        <p v-if="route.query.error === 'InvalidVerificationCode'" role="alert" class="text-sm text-red-600">
          That code didn’t match. Check your email and try again.
        </p>
        <UButton type="submit" class="w-full justify-center bg-[#E74B0C] hover:bg-[#cf4209] text-white py-2.5">
          Verify email
        </UButton>
      </form>

      <NuxtLink to="/auth/login" class="block text-sm text-[#E74B0C] hover:underline">Back to sign in</NuxtLink>
    </div>
  </main>
</template>

<script setup lang="ts">
import { useRoute } from '#imports'

const route = useRoute()
</script>
