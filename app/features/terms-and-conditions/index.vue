<template>
  <div class="flex min-h-svh flex-col bg-(--portal-page) text-(--portal-ink)">
    <Navigation />

    <main class="flex-1">
      <UContainer class="public-page-enter max-w-6xl space-y-5 py-12 sm:py-20">
        <h1 class="text-4xl font-semibold text-(--portal-brand)">Terms and conditions</h1>

        <a v-if="termsUrl" :href="termsUrl" class="text-(--portal-brand) underline">Read the Terms of Service</a>
        <p v-else-if="pending" role="status" class="text-(--portal-muted)">Loading terms…</p>
        <p v-else class="text-(--portal-muted)">The published terms are currently unavailable.</p>
      </UContainer>
    </main>

    <Footer :policy="data?.policy" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useSeoMeta } from '#imports'
import { useSignupPolicy } from '~/composables/useSignupPolicy'

const { data, pending } = useSignupPolicy()
const termsUrl = computed(() => data.value?.policy?.termsUrl)

useSeoMeta({ title: 'Terms and conditions | Family iDee' })
</script>
