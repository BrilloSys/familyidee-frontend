<template>
  <fieldset class="grid min-w-0 gap-3 sm:grid-cols-2" aria-label="Birth details">
    <UFormField label="Birth date (optional)">
      <UInput v-model="birthDate" type="date" min="0001-01-01" :max="today" autocomplete="bday" class="w-full" />
    </UFormField>
    <UFormField v-if="birthDate" label="Show birthday as">
      <USelect v-model="display" :items="displayOptions" class="w-full" />
    </UFormField>
    <UFormField v-else label="Birth year (optional)">
      <UInput :model-value="birthYear" type="number" min="1" :max="today.slice(0, 4)" placeholder="If only the year is known"
        class="w-full" @update:model-value="birthYear = String($event ?? '')" />
    </UFormField>
  </fieldset>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
import type { BirthDateDisplay } from '~/utils/birthDate'

const birthDate = defineModel<string>('date', { required: true })
const birthYear = defineModel<string>('year', { required: true })
const display = defineModel<BirthDateDisplay>('display', { required: true })

const now = new Date()
const today = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
const displayOptions = useLookupOptions<BirthDateDisplay>('birth-date-display', [
  { label: 'Full date', value: 'full' },
  { label: 'Month and year', value: 'month-year' },
  { label: 'Year only', value: 'year' },
])
</script>
