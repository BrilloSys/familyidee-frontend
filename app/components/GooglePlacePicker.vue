<template>
  <div class="google-place-picker">
    <div ref="host" />
    <p v-if="status" class="google-picker-status" role="status">{{ status }}</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { loadGooglePlaces, type GooglePlace } from '~/utils/googlePlaces'

const props = defineProps<{ label: string }>()
const emit = defineEmits<{ select: [id: string] }>()
const host = ref<HTMLElement>()
const status = ref('Loading Google Maps search…')
const apiKey = String(useRuntimeConfig().public.googleMapsApiKey || '').trim()

onMounted(async () => {
  if (!apiKey) return
  try {
    await loadGooglePlaces(apiKey)
    if (!host.value) return
    const search = document.createElement('gmp-basic-place-autocomplete')
    search.setAttribute('placeholder', 'Search for an address or place')
    search.setAttribute('aria-label', props.label)
    search.setAttribute('description', props.label)
    search.addEventListener('gmp-select', (event) => {
      const place = (event as Event & { place?: GooglePlace }).place
      if (place?.id) emit('select', place.id)
    })
    search.addEventListener('gmp-error', () => {
      status.value = 'Google Maps search is unavailable. Search the city directory or enter the location manually.'
    })
    host.value.append(search)
    status.value = ''
  } catch {
    status.value = 'Google Maps search is unavailable. Search the city directory or enter the location manually.'
  }
})
</script>

<style scoped>
.google-place-picker :deep(gmp-basic-place-autocomplete) { display: block; width: 100%; }
.google-picker-status { color: var(--portal-muted); font-size: .8rem; }
</style>
