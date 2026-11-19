<!-- <template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer">
    <UAvatar src="https://github.com/benjamincanac.png" class="w-10 h-10"/>
    <p class="text-[6px] text-[#1F1A14]">
      {{ data.name }} {{ data.surname }}
    </p>
    <p class="text-[5px] text-[#6B5D43]">{{ data.yearOfBirth }} - {{ data.yearOfDeath }}</p>
  </div>
</template> -->

<template>
  <div class="rounded-full flex flex-col items-center justify-start cursor-pointer relative">
    <!-- Hidden Top Handle (still functions as an anchor for connection lines) -->
    <Handle type="target" :position="'top' as any" class="!bg-transparent !border-none !w-0 !h-0" />

    <UAvatar src="https://github.com/benjamincanac.png" class="w-10 h-10"/>
    <p class="text-[6px] text-[#1F1A14] mt-1 text-center">
      {{ data.name }} {{ data.surname }}
    </p>
    <p class="text-[5px] text-[#6B5D43] text-center">{{ data.yearOfBirth }} - {{ data.yearOfDeath ?? '' }}</p>

    <!-- Hidden Bottom Handle (still functions as an anchor for connection lines) -->
    <Handle type="source" :position="'bottom' as any" class="!bg-transparent !border-none !w-0 !h-0" />
  </div>
</template>

<script setup lang="ts">
import { Handle } from '@vue-flow/core'
import type { PersonNodeType } from '~/features/dashboard/tree/api/types';

defineProps<{
  data: PersonNodeType
}>()
</script>



