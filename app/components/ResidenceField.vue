<template>
  <div class="residence-field" @focusout="onFocusOut">
    <label v-if="mode !== 'google'" :for="inputId">{{ label }} <span class="optional">(optional)</span></label>
    <span v-else>{{ label }} <span class="optional">(optional)</span></span>
    <div v-if="mode === 'manual'" class="manual-fields">
      <UInput :id="inputId" :model-value="model?.city ?? ''" :maxlength="120" placeholder="City or town"
        @update:model-value="updateManual('city', $event)" />
      <UInput aria-label="Country (optional)" :model-value="model?.country ?? ''" :maxlength="120" placeholder="Country"
        @update:model-value="updateManual('country', $event)" />
      <UInput v-if="!builtInOnly" class="address-input" aria-label="Street address (optional)"
        :model-value="model?.address ?? ''" :maxlength="240" placeholder="Street address"
        @update:model-value="updateManual('address', $event)" />
    </div>
    <div v-else-if="mode === 'google'" class="google-search">
      <GooglePlacePicker :label="label" @select="chooseGooglePlace" />
      <GooglePlaceDetails v-if="model?.googlePlaceId" :place-id="model.googlePlaceId" />
      <UInput v-if="model?.googlePlaceId" aria-label="Location name (optional)" :model-value="model.address ?? ''"
        :maxlength="240" placeholder="Location name for the tree (optional)" @update:model-value="updateGoogleLabel" />
      <p v-else-if="model">{{ residenceLabel(model) }}</p>
      <button v-if="model" type="button" class="mode-button" :aria-label="'Clear ' + label" @click="clear">Clear location</button>
    </div>
    <div v-else class="search-field">
      <input :id="inputId" ref="input" type="text" role="combobox" autocomplete="off" aria-autocomplete="list"
        :aria-expanded="open && results.length > 0" :aria-controls="listId"
        :aria-activedescendant="open && active >= 0 ? listId + '-' + active : undefined"
        :placeholder="placeholder" :value="query" maxlength="180" @input="onInput" @focus="showResults"
        @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.enter="chooseActive" @keydown.esc="close" />
      <button v-if="query" type="button" class="clear" :aria-label="'Clear ' + label" @click="clear">×</button>
      <ul v-if="open && results.length" :id="listId" role="listbox" class="suggestions">
        <li v-for="(place, index) in results" :id="listId + '-' + index" :key="place.placeId ?? index" role="option"
          :aria-selected="index === active" @pointerdown.prevent @click="choose(place)">
          <strong>{{ place.city }}</strong>
          <span>{{ [...new Set([place.region, place.country].filter(Boolean))].join(', ') }}</span>
        </li>
      </ul>
    </div>
    <p v-if="status" class="optional" role="status">{{ status }}</p>
    <div class="location-modes">
      <button v-if="googleAvailable && mode !== 'google'" type="button" class="mode-button" @click="setMode('google')">Search Google Maps</button>
      <button v-if="mode !== 'directory'" type="button" class="mode-button" @click="setMode('directory')">Search city directory</button>
      <button v-if="mode !== 'manual'" type="button" class="mode-button" @click="setMode('manual')">Enter manually</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { residenceLabel, searchPlaces, type ResidenceValue } from '~/utils/residenceSearch'

const props = withDefaults(defineProps<{ label: string; placeholder?: string; builtInOnly?: boolean }>(), { placeholder: 'Search for a city or town' })
const model = defineModel<ResidenceValue | null>({ required: true })
const inputId = useId()
const listId = inputId + '-places'
const input = ref<HTMLInputElement>()
const query = ref(residenceLabel(model.value))
const apiKey = String(useRuntimeConfig().public.googleMapsApiKey || '').trim()
const googleAvailable = computed(() => !!apiKey && !props.builtInOnly)
type LocationMode = 'directory' | 'google' | 'manual'
const mode = ref<LocationMode>(googleAvailable.value && (!model.value || model.value.googlePlaceId) ? 'google' : 'directory')
const results = ref<ResidenceValue[]>([])
const open = ref(false)
const active = ref(-1)
const status = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let sequence = 0

watch(model, value => {
  if (!open.value || value?.placeId || value?.googlePlaceId) query.value = residenceLabel(value)
})

function close() {
  open.value = false
  active.value = -1
}

function onFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) close()
}

function showResults() {
  if (!model.value?.placeId && mode.value === 'directory') open.value = true
}

function onInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value
  open.value = true
  model.value = query.value.trim() ? { city: query.value.trim(), country: '' } : null
  results.value = []
  active.value = -1
  status.value = ''
  clearTimeout(timer)
  const version = ++sequence
  if (query.value.trim().length < 2) return

  timer = setTimeout(async () => {
    try {
      const places = await suggestions(query.value)
      if (sequence !== version) return
      results.value = places
      if (!places.length) status.value = 'No matching places. You can enter a city and country manually.'
    } catch {
      if (sequence === version) status.value = 'Place suggestions are unavailable. You can enter the location manually.'
    }
  }, 180)
}

async function suggestions(text: string) {
  if (props.builtInOnly) return searchPlaces(text)
  const builtIn = await searchPlaces(text).catch(() => [])
  try {
    const managed = await $fetch<{ items: ResidenceValue[]; replacedPlaceIds: number[] }>('/api/lookups/places', {
      query: { search: text, sourceIds: builtIn.flatMap(place => place.placeId ? [place.placeId] : []) },
    })
    const replaced = new Set(managed.replacedPlaceIds)
    return [...managed.items, ...builtIn.filter(place => !place.placeId || !replaced.has(place.placeId))].slice(0, 12)
  } catch {
    return builtIn
  }
}

function move(direction: number) {
  if (!results.value.length) return
  open.value = true
  const count = results.value.length
  active.value = active.value < 0 ? (direction > 0 ? 0 : count - 1) : (active.value + direction + count) % count
}

function chooseActive(event: KeyboardEvent) {
  if (!open.value || !results.value.length) return
  event.preventDefault()
  const option = results.value[active.value < 0 ? 0 : active.value]
  if (option) choose(option)
}

function choose(place: ResidenceValue) {
  sequence++
  status.value = ''
  query.value = residenceLabel(place)
  model.value = place
  results.value = []
  close()
}

function chooseGooglePlace(googlePlaceId: string) {
  choose({ city: '', country: '', googlePlaceId })
}

function updateGoogleLabel(address: string) {
  if (model.value?.googlePlaceId) model.value = { ...model.value, address }
}

function clear() {
  sequence++
  status.value = ''
  query.value = ''
  results.value = []
  model.value = null
  close()
  input.value?.focus()
}

function updateManual(key: 'city' | 'country' | 'address', value: string) {
  const place = { city: model.value?.city ?? '', country: model.value?.country ?? '', address: model.value?.address ?? '', [key]: value }
  model.value = place.city.trim() || place.country.trim() || place.address.trim() ? place : null
}

function setMode(next: LocationMode) {
  mode.value = next
  clearTimeout(timer)
  sequence++
  results.value = []
  status.value = ''
  close()
  nextTick(() => document.getElementById(inputId)?.focus())
}

onBeforeUnmount(() => { clearTimeout(timer); sequence++ })
</script>

<style scoped>
.residence-field { display: grid; gap: .35rem; min-width: 0; font-size: .875rem; }
.optional, .suggestions span { color: var(--portal-muted, #6b5d43); font-size: .8rem; }
.search-field { position: relative; }
.search-field input { width: 100%; min-height: 2.5rem; border: 1px solid var(--portal-border, #d9cdb9); border-radius: .65rem; padding: .5rem 2.2rem .5rem .75rem; background: var(--portal-sidebar, #fff); }
.search-field input:focus-visible { outline: 2px solid var(--portal-accent, #b8431a); outline-offset: 1px; }
.clear { position: absolute; inset-inline-end: .1rem; top: 0; height: 100%; width: 2.25rem; font-size: 1.2rem; }
.manual-fields { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; }
.address-input { grid-column: 1 / -1; }
.google-search { display: grid; gap: .5rem; }
.location-modes { display: flex; flex-wrap: wrap; gap: .25rem .75rem; }
.mode-button { justify-self: start; color: var(--portal-accent, #9e380f); text-decoration: underline; font-size: .8rem; }
.suggestions { position: absolute; z-index: 20; top: calc(100% + .25rem); inset-inline: 0; max-height: 15rem; overflow: auto; padding: .25rem; border: 1px solid var(--portal-border, #d9cdb9); border-radius: .65rem; background: var(--portal-sidebar, #fff); box-shadow: 0 4px 16px #21180c26; }
.suggestions li { display: grid; padding: .45rem .65rem; border-radius: .35rem; cursor: pointer; }
.suggestions li:hover, .suggestions li[aria-selected='true'] { background: var(--portal-active, #ffede5); }
</style>
