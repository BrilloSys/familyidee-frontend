<template>
  <div class="space-y-2">
    <UFormField label="Kinship language" :description="showDescription ? 'Used for relationship names on your family tree.' : undefined">
      <USelect :model-value="selectedLanguageCode" :items="options" :loading="isLoading || isSaving"
        :disabled="isLoading || isSaving || !options.length" placeholder="Choose a language" class="w-full"
        @update:model-value="save" />
    </UFormField>
    <p v-if="error" class="text-sm text-red-700" role="alert">
      {{ error }}
      <button v-if="!options.length" type="button" class="ml-1 underline" @click="load">Try again</button>
    </p>
    <p v-else-if="saved" class="text-sm text-[var(--portal-muted)]" role="status">Language preference saved.</p>
  </div>
</template>

<script setup lang="ts">
import { useQueryClient } from '@tanstack/vue-query'

defineProps<{ showDescription?: boolean }>()
const { selectedLanguageCode, languages, selectLanguage, loadLanguage, loadTerms } = useIndigenousLanguage()
const queryClient = useQueryClient()
const options = computed(() => languages.value.map(language => ({ value: language.languageCode, label: language.languageName })))
const isLoading = ref(true)
const isSaving = ref(false)
const saved = ref(false)
const error = ref('')

async function load() {
  error.value = ''
  isLoading.value = true
  try {
    await loadLanguage()
    if (!options.value.length) error.value = 'No kinship languages are available.'
  } catch {
    error.value = 'Couldn’t load kinship languages. Please try again.'
  } finally {
    isLoading.value = false
  }
}

async function save(code: string) {
  if (isSaving.value || code === selectedLanguageCode.value) return
  error.value = ''
  saved.value = false
  isSaving.value = true
  try {
    await selectLanguage(code)
    saved.value = true
    void queryClient.invalidateQueries({ queryKey: ['tree'] })
    void queryClient.invalidateQueries({ queryKey: ['people'] })
    void queryClient.invalidateQueries({ queryKey: ['person'] })
    await loadTerms(selectedLanguageCode.value)
  } catch {
    error.value = saved.value ? 'Language preference saved. Couldn’t load kinship terms.' : 'Couldn’t save your language preference.'
  } finally {
    isSaving.value = false
  }
}

onMounted(load)
</script>
