<template>
  <div class="residence-field" @focusout="onFocusOut">
    <label :for="inputId">{{ label }} <span class="optional">(optional)</span></label>
    <div v-if="manual" class="manual-fields">
      <UInput :id="inputId" :model-value="model?.city ?? ''" :maxlength="120" placeholder="City or town"
        @update:model-value="updateManual('city', $event)" />
      <UInput aria-label="Country (optional)" :model-value="model?.country ?? ''" :maxlength="120" placeholder="Country"
        @update:model-value="updateManual('country', $event)" />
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
    <button type="button" class="manual-toggle" @click="toggleManual">{{ manual ? 'Search locations' : 'Enter manually' }}</button>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import { residenceLabel, searchPlaces, type ResidenceValue } from '~/utils/residenceSearch'

const props = withDefaults(defineProps<{ label: string; placeholder?: string; builtInOnly?: boolean }>(), { placeholder: 'Search for a city or town' })
const model = defineModel<ResidenceValue | null>({ required: true })
const inputId = useId()
const listId = inputId + '-places'
const input = ref<HTMLInputElement>()
const query = ref(residenceLabel(model.value))
const manual = ref(false)
const results = ref<ResidenceValue[]>([])
const open = ref(false)
const active = ref(-1)
const status = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
let sequence = 0

watch(model, value => {
  if (!open.value || value?.placeId) query.value = residenceLabel(value)
})

function close() {
  open.value = false
  active.value = -1
}

function onFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) close()
}

function showResults() {
  if (!model.value?.placeId && !manual.value) open.value = true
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

function clear() {
  sequence++
  status.value = ''
  query.value = ''
  results.value = []
  model.value = null
  close()
  input.value?.focus()
}

function updateManual(key: 'city' | 'country', value: string) {
  const place = { city: model.value?.city ?? '', country: model.value?.country ?? '', [key]: value }
  model.value = place.city.trim() || place.country.trim() ? place : null
}

function toggleManual() {
  manual.value = !manual.value
  sequence++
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
.manual-toggle { justify-self: start; color: var(--portal-accent, #9e380f); text-decoration: underline; font-size: .8rem; }
.suggestions { position: absolute; z-index: 20; top: calc(100% + .25rem); inset-inline: 0; max-height: 15rem; overflow: auto; padding: .25rem; border: 1px solid var(--portal-border, #d9cdb9); border-radius: .65rem; background: var(--portal-sidebar, #fff); box-shadow: 0 4px 16px #21180c26; }
.suggestions li { display: grid; padding: .45rem .65rem; border-radius: .35rem; cursor: pointer; }
.suggestions li:hover, .suggestions li[aria-selected='true'] { background: var(--portal-active, #ffede5); }
</style>
