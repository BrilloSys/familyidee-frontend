<!-- <template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer">
    <UAvatar src="https://github.com/benjamincanac.png" class="w-10 h-10"/>
    <p class="text-[6px] text-[#1F1A14]">
      {{ data.name }} {{ data.surname }}
    </p>
    <p class="text-[5px] text-[#6B5D43]">{{ data.yearOfBirth }} - {{ data.yearOfDeath }}</p>
  </div>
</template> -->

<!-- <template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer relative">
    <Handle type="target" :position="'top' as any" class="!bg-transparent !border-none !w-0 !h-0" />

    <UAvatar src="https://github.com/benjamincanac.png" class="w-10 h-10"/>
    <p class="text-[6px] text-[#1F1A14] mt-1 text-center">
      {{ data.name }} {{ data.surname }}
    </p>
    <p class="text-[5px] text-[#6B5D43] text-center">{{ data.yearOfBirth }} - {{ data.yearOfDeath ?? '' }}</p>

    <Handle type="source" :position="'bottom' as any" class="!bg-transparent !border-none !w-0 !h-0" />
  </div>
</template>

<script setup lang="ts">
import { Handle } from '@vue-flow/core'
import type { PersonNodeType } from '~/features/dashboard/tree/api/types';

defineProps<{
  data: PersonNodeType
}>()
</script> -->



<template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer relative">
    <!-- Hidden Top Handle (still functions as an anchor for connection lines) -->
    <Handle type="target" :position="'top' as any" class="!bg-transparent !border-none !w-0 !h-0" />

    <UAvatar src="https://github.com/benjamincanac.png" class="w-10 h-10"/>
    <p class="text-[6px] text-[#1F1A14] mt-1 text-center">
      {{ data.name }} {{ data.surname }}
    </p>
    <p class="text-[5px] text-[#6B5D43] text-center">{{ data.yearOfBirth }} - {{ data.yearOfDeath ?? '' }}</p>
    <span
      v-if="data.relationLabel"
      class="text-[5px] font-medium px-1.5 py-0.2 mt-0.5 rounded-full bg-[#F5DCC9] text-[#8A2E0F] text-center"
    >
      {{ data.relationLabel }}
    </span>

    <!-- Hidden Bottom Handle (still functions as an anchor for connection lines) -->
    <Handle type="source" :position="'bottom' as any" class="!bg-transparent !border-none !w-0 !h-0" />
  </div>
</template>



<script setup lang="ts">

import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import type { PersonNodeType } from '~/features/dashboard/tree/api/types'
import { useIndigenousLanguage, type LineageSideKey } from '~/composables/useIndigenousLanguage'

const props = defineProps<{
  data: PersonNodeType
}>()

const { selectedLanguageCode, findTerm } = useIndigenousLanguage()

function toLineageSideKey(side?: string | null): LineageSideKey | undefined {
  if (!side) return undefined
  const normalized = side.trim().toLowerCase()
  if (normalized === 'paternal' || normalized === 'maternal') {
    return normalized as LineageSideKey
  }
  return undefined
}

const displayRelationLabel = computed(() => {
  const base = props.data?.relationLabel
  if (!base) return null
  if (base === 'Self' || !selectedLanguageCode.value) return base

  const lineageSide = toLineageSideKey(props.data?.lineageSide)
  const term = findTerm(base, lineageSide)
  return term?.vernacularName || base
})
</script>



<!-- <script setup lang="ts">
import { Handle } from '@vue-flow/core'
import type { PersonNodeType } from '~/features/dashboard/tree/api/types';
import { useIndigenousLanguage, type LineageSideKey } from '~/composables/useIndigenousLanguage'
import { computed } from 'vue'

defineProps<{
  data: PersonNodeType
}>()

const { selectedLanguageCode, findTerm } = useIndigenousLanguage()
const props = defineProps<{
  data: PersonNodeType
}>()


const displayRelationLabel = computed(() => {
  const base = props.data?.relationLabel
  if (!base) return null
  if (base === 'Self' || !selectedLanguageCode.value) return base

  const term = findTerm(base, selectedLanguageCode.value)
  return term?.vernacularName || base
})
</script> -->