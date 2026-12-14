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



<!-- <template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer relative">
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
</script> -->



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




<template>
  <div
    class="relative flex min-w-[120px] max-w-[140px] flex-col items-center justify-start rounded-xl bg-[#FFFCF6] px-3 py-2 text-center shadow-sm"
  >
    <!-- Incoming relationship connection -->
    <Handle
      type="target"
      :position="'top' as any"
      class="!absolute !left-1/2 !top-0 !h-2 !w-2 !-translate-x-1/2 !-translate-y-1/2 !border-0 !bg-transparent !opacity-0"
    />

    <UAvatar
      src="https://github.com/benjamincanac.png"
      class="h-10 w-10 shrink-0"
    />

    <p
      class="mt-2 w-full break-words text-[11px] font-semibold leading-tight text-[#1F1A14]"
    >
      {{ data.name }} {{ data.surname }}
    </p>

    <p
      class="mt-1 text-[9px] leading-tight text-[#6B5D43]"
    >
      {{ data.yearOfBirth || '' }}
      <template v-if="data.yearOfBirth && data.yearOfDeath">
        -
      </template>
      {{ data.yearOfDeath ?? '' }}
    </p>

    <span
      v-if="displayRelationLabel"
      class="mt-1.5 max-w-full break-words rounded-full bg-[#F5DCC9] px-2 py-1 text-[9px] font-medium leading-tight text-[#8A2E0F]"
    >
      {{ displayRelationLabel }}
    </span>

    <!-- Outgoing relationship connection -->
    <Handle
      type="source"
      :position="'bottom' as any"
      class="!absolute !bottom-0 !left-1/2 !h-2 !w-2 !-translate-x-1/2 !translate-y-1/2 !border-0 !bg-transparent !opacity-0"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Handle } from '@vue-flow/core'
import type { PersonNodeType } from '~/features/dashboard/tree/api/types'
import {
  useIndigenousLanguage,
  type LineageSideKey
} from '~/composables/useIndigenousLanguage'

const props = defineProps<{
  data: PersonNodeType
}>()

const { selectedLanguageCode, findTerm } = useIndigenousLanguage()

function toLineageSideKey(
  side?: string | null
): LineageSideKey | undefined {
  if (!side) return undefined

  const normalized = side.trim().toLowerCase()

  if (
    normalized === 'paternal' ||
    normalized === 'maternal'
  ) {
    return normalized as LineageSideKey
  }

  return undefined
}

const displayRelationLabel = computed(() => {
  const base = props.data?.relationLabel

  if (!base) return null

  if (
    base === 'Self' ||
    !selectedLanguageCode.value
  ) {
    return base
  }

  const lineageSide = toLineageSideKey(
    props.data?.lineageSide
  )

  const term = findTerm(base, lineageSide)

  return term?.vernacularName || base
})
</script>
