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
    <ResidenceField v-if="!namesOnly" v-model="model.birthplace" label="Born in" class="sm:col-span-2" />
    <BirthDateFields v-if="!namesOnly" v-model:date="model.birthDate" v-model:year="model.birthYear"
      v-model:display="model.birthDateDisplay" class="sm:col-span-2" />
  </div>
</template>

<script setup lang="ts">
import type { FirstLeafDraft } from './draft'

defineProps<{ namesOnly?: boolean }>()
const model = defineModel<FirstLeafDraft>({ required: true })
</script>
