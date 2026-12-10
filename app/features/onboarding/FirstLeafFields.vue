<template>
  <div class="grid gap-3 sm:grid-cols-2">
    <UFormField label="First name" required>
      <UInput v-model="model.firstName" required :maxlength="100" autocomplete="given-name" class="w-full" />
    </UFormField>
    <UFormField label="Surname" required>
      <UInput v-model="model.lastName" required :maxlength="100" autocomplete="family-name" class="w-full" />
    </UFormField>
    <UFormField v-if="!namesOnly" label="Additional name (optional)" class="sm:col-span-2">
      <UInput v-model="model.additionalName" :maxlength="100" autocomplete="additional-name" class="w-full" />
    </UFormField>
    <ResidenceField v-if="!namesOnly" v-model="model.birthplace" label="Born in" />
    <UFormField v-if="!namesOnly" label="Birth year (optional)">
      <UInput v-model="model.birthYear" type="number" min="1" :max="new Date().getFullYear()" class="w-full" />
    </UFormField>
  </div>
</template>

<script setup lang="ts">
import type { FirstLeafDraft } from './draft'

defineProps<{ namesOnly?: boolean }>()
const model = defineModel<FirstLeafDraft>({ required: true })
</script>
