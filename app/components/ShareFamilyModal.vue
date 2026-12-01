<template>

<UModal v-model:open="isOpen" title="Share with family">

<template #body>

<div class="space-y-4">

<div>

<label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">

Choose a template

</label>

<div class="grid grid-cols-2 gap-2">

<button

v-for="tpl in SHARE_TEMPLATES"

:key="tpl.id"

type="button"

class="text-left p-2.5 rounded border transition cursor-pointer"

:class="

selectedTemplateId === tpl.id

? 'border-[#B8431A] bg-[#F5EEDF]'

: 'border-[#E2D7BD] bg-[#FFFCF6] hover:bg-[#F5EEDF]/50'

"

@click="applyTemplate(tpl.id)"

>

<p class="text-xs font-semibold text-[#1F1A14]">{{ tpl.label }}</p>

<p class="text-[11px] text-[#6B5D43] mt-0.5">{{ tpl.description }}</p>

</button>

</div>

</div>



<div>

<label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">

Message preview (editable)

</label>

<UTextarea v-model="draftBody" :rows="6" class="w-full" />

</div>

</div>

</template>



<template #footer>

<div class="flex flex-wrap justify-end gap-2 w-full">

<UButton

color="neutral"

variant="outline"

icon="i-lucide-copy"

@click="copyDraft"

>

Copy

</UButton>

<UButton

color="neutral"

variant="outline"

icon="i-lucide-mail"

@click="openEmail"

>

Email

</UButton>

<UButton

class="bg-[#B8431A] hover:bg-[#cf4209] text-white"

icon="i-lucide-message-circle"

@click="openWhatsApp"

>

WhatsApp

</UButton>

</div>

</template>

</UModal>

</template>
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useToast } from '#imports'
import { SHARE_TEMPLATES, type ShareContext, type ShareTemplateId } from '~/utils/shareTemplates'

const isOpen = defineModel<boolean>('open', { default: false })
const props = defineProps<{ context: ShareContext }>()
const toast = useToast()

const selectedTemplateId = ref<ShareTemplateId>('whatsapp-warm')
const draftSubject = ref('')
const draftBody = ref('')

function applyTemplate(id: ShareTemplateId) {
  selectedTemplateId.value = id
  const tpl = SHARE_TEMPLATES.find((t) => t.id === id) ?? SHARE_TEMPLATES[0]!
  const built = tpl.build(props.context)
  draftSubject.value = built.subject
  draftBody.value = built.body
}

watch(
  [() => props.context, isOpen],
  ([, open]: [ShareContext, boolean]) => {
    if (open) {
      if (props.context.memory) {
        applyTemplate('memory-story')
      } else if (props.context.eventLabel) {
        applyTemplate('birthday-hype')
      } else {
        applyTemplate('whatsapp-warm')
      }
    }
  },
  { immediate: true }
)

function openWhatsApp() {
  const url = `https://wa.me/?text=${encodeURIComponent(draftBody.value)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}

function openEmail() {
  window.location.href = `mailto:?subject=${encodeURIComponent(draftSubject.value)}&body=${encodeURIComponent(draftBody.value)}`
}

async function copyDraft() {
  try {
    await navigator.clipboard.writeText(draftBody.value)
    toast.add({ title: 'Message copied', color: 'success' })
  } catch {
    toast.add({ title: 'Could not copy automatically', color: 'warning' })
  }
}
</script>