<template>
  <UModal v-model:open="open" :title="card.title" :description="card.description" :close="false"
    :ui="{ content: 'max-w-md rounded-2xl', header: 'border-none', footer: 'border-none justify-between' }"
    @update:open="value => { if (!value) emit('dismiss') }">
    <template #title>
      <span class="guide-heading" aria-live="polite">
        <component :is="card.icon" :size="38" aria-hidden="true" />
        <span>{{ card.title }}</span>
      </span>
    </template>
    <template #body>
      <progress class="guide-progress" :value="step + 1" :max="cards.length" aria-label="Tour progress" />
    </template>
    <template #footer>
      <span class="text-sm text-[#6b5d43]">{{ step + 1 }} of {{ cards.length }}</span>
      <div class="flex flex-wrap justify-end gap-2">
        <UButton color="neutral" variant="ghost" @click="finish(false)">Skip</UButton>
        <UButton class="rounded-full bg-[#b8431a] text-white hover:bg-[#8a2e0f]" @click="advance">{{ buttonLabel }}</UButton>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Hand, Network, Sprout, Users } from 'lucide-vue-next'

const props = defineProps<{ preview?: boolean; canAddParent?: boolean }>()
const emit = defineEmits<{ dismiss: []; action: [] }>()
const open = defineModel<boolean>('open', { required: true })
const step = ref(0)
const cards = computed(() => [
  { icon: Sprout, title: props.preview ? 'Start your family tree' : 'Your tree is planted', description: props.preview ? 'Start with yourself and grow your private family tree one person at a time.' : 'Your first person is on the tree. You can now bring your family in.' },
  { icon: Hand, title: 'How to move around', description: 'Drag to pan. Pinch, scroll or use the zoom buttons to get closer.' },
  { icon: Network, title: 'How editing works', description: 'Open Edit mode and select a person to edit their profile or add a relative.' },
  { icon: Users, title: 'Build your close family first', description: 'Record the people you know first. You can add grandparents and extended family as you learn more.' },
])
const card = computed(() => cards.value[step.value]!)
const buttonLabel = computed(() => step.value === 0 ? 'Show me around' : step.value < cards.value.length - 1 ? 'Next' :
  props.preview ? 'Begin your tree' : props.canAddParent ? 'Add a parent now' : 'Done')
watch(open, value => { if (value) step.value = 0 })

function finish(action: boolean) {
  open.value = false
  emit('dismiss')
  if (action) emit('action')
}

function advance() {
  if (step.value < cards.value.length - 1) step.value++
  else finish(!!(props.preview || props.canAddParent))
}
</script>

<style scoped>
.guide-heading { display: grid; gap: .85rem; padding: .4rem 0; color: #1a1206; font-size: clamp(1.35rem, 5vw, 1.85rem); font-weight: 730; line-height: 1.15; }
.guide-heading svg { color: #b8431a; }
.guide-progress { width: 100%; height: .3rem; accent-color: #b8431a; }
</style>
