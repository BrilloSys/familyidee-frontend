<template>
  <div class="google-place-details">
    <div ref="host" />
    <p v-if="status" class="google-place-status" role="status">{{ status }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { googlePlaceCoordinates, loadGooglePlaces, type GooglePlace } from '~/utils/googlePlaces'

const props = defineProps<{ placeId: string }>()
const emit = defineEmits<{ coordinates: [id: string, coordinates: { lat: number, lon: number }] }>()
const host = ref<HTMLElement>()
const status = ref('')
const apiKey = String(useRuntimeConfig().public.googleMapsApiKey || '').trim()

watch([host, () => props.placeId], async ([container, placeId], _, onCleanup) => {
  if (!container || !apiKey) return
  let active = true
  const events = new AbortController()
  onCleanup(() => {
    active = false
    events.abort()
    container.replaceChildren()
  })
  status.value = 'Loading Google Maps place…'
  try {
    await loadGooglePlaces(apiKey)
    if (!active) return
    const details = document.createElement('gmp-place-details-compact') as HTMLElement & { place?: GooglePlace }
    const request = document.createElement('gmp-place-details-place-request')
    request.setAttribute('place', placeId)
    details.setAttribute('orientation', 'horizontal')
    details.append(request, document.createElement('gmp-place-name'), document.createElement('gmp-place-address'),
      document.createElement('gmp-place-attribution'))
    details.addEventListener('gmp-load', () => {
      status.value = ''
      const coordinates = googlePlaceCoordinates(placeId, details.place)
      if (coordinates) emit('coordinates', placeId, coordinates)
    }, { signal: events.signal })
    details.addEventListener('gmp-error', () => {
      status.value = 'This Google Maps place could not be loaded.'
    }, { signal: events.signal })
    container.append(details)
  } catch {
    if (active) status.value = 'This Google Maps place could not be loaded.'
  }
}, { immediate: true })
</script>

<style scoped>
.google-place-details :deep(gmp-place-details-compact) {
  display: block;
  --gmp-mat-color-surface: var(--portal-panel, #fff);
  --gmp-mat-color-on-surface: var(--portal-ink, #23170f);
  --gmp-mat-color-on-surface-variant: var(--portal-muted, #635541);
  --gmp-mat-font-family: inherit;
}
.google-place-status { color: var(--portal-muted); font-size: .8rem; }
</style>
