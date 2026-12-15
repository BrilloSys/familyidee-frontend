<template>
  <footer class="border-t border-(--portal-border) bg-(--portal-panel) text-sm text-(--portal-muted)">
    <UContainer class="flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
      <p>© {{ year }} Family iDee</p>

      <nav v-if="policy" aria-label="Legal" class="flex flex-wrap gap-x-5 gap-y-2">
        <a :href="policy.privacyUrl" class="hover:underline">Privacy notice</a>
        <a :href="policy.termsUrl" class="hover:underline">Terms of service</a>
        <a :href="policy.usageUrl" class="hover:underline">Usage policy</a>
      </nav>
    </UContainer>
  </footer>
</template>

<script setup lang="ts">
import type { SignupPolicy } from '~/composables/useSignupPolicy'

defineProps<{ policy?: SignupPolicy | null }>()
const year = new Date().getFullYear()
</script>
