<template>
  <AppDialog v-model:open="isOpen" title="Print & export tree">
    <template #body>
      <div class="space-y-4">
        <!-- Printable templates (repurposed from template selector grid) -->
        <div>
          <label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">
            Choose a print template
          </label>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="tpl in printTemplates"
              :key="tpl.id"
              type="button"
              class="text-left p-2.5 rounded border transition cursor-pointer"
              :class="
                selectedTemplateId === tpl.id
                  ? 'border-[#B8431A] bg-[#F5EEDF]'
                  : 'border-[#E2D7BD] bg-[#FFFCF6] hover:bg-[#F5EEDF]/50'
              "
              @click="selectedTemplateId = tpl.id"
            >
              <p class="text-xs font-semibold text-[#1F1A14]">{{ tpl.label }}</p>
              <p class="text-[11px] text-[#6B5D43] mt-0.5">{{ tpl.description }}</p>
            </button>
          </div>
        </div>

        <!-- Paper size & orientation -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">
              Paper size
            </label>
            <USelect
              v-model="paperSize"
              :items="paperSizeOptions"
              value-key="value"
              label-key="label"
              class="w-full"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">
              Orientation
            </label>
            <USelect
              v-model="orientation"
              :items="orientationOptions"
              value-key="value"
              label-key="label"
              class="w-full"
            />
          </div>
        </div>

        <!-- Branch & generation -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">
              Branch
            </label>
            <USelect
              v-model="rootPersonId"
              :items="branchOptions"
              value-key="value"
              label-key="label"
              class="w-full"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-[#6B5D43] uppercase mb-1.5">
              Generation
            </label>
            <USelect
              v-model="generation"
              :items="generationOptions"
              value-key="value"
              label-key="label"
              class="w-full"
            />
          </div>
        </div>

        <!-- Live preview summary -->
        <div class="rounded border border-[#E2D7BD] bg-[#F5EEDF]/60 p-3 space-y-1">
          <div class="flex items-center justify-between text-xs font-semibold text-[#1F1A14]">
            <span>{{ treeName || 'Family Tree' }}</span>
            <span class="text-[#8A2E0F]">{{ paperSize }} · {{ orientation }}</span>
          </div>
          <p class="text-xs text-[#6B5D43]">
            {{ activeTemplate.label }} — {{ filteredPeople.length }}
            {{ filteredPeople.length === 1 ? 'person' : 'people' }} · {{ pageCount }}
            {{ pageCount === 1 ? 'page' : 'pages' }} ({{ scopeLabel }})
          </p>
        </div>

        <p v-if="exportError" class="text-xs text-red-600">
          {{ exportError }}
        </p>
      </div>
    </template>

    <template #footer>
      <div class="flex flex-wrap justify-end gap-2 w-full">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-image"
          :loading="isExporting === 'Png'"
          class="cursor-pointer"
          @click="downloadExport('Png')"
        >
          PNG
        </UButton>

        <UButton
          class="dialog-primary"
          icon="i-lucide-file-down"
          :loading="isExporting === 'Pdf'"
          @click="downloadExport('Pdf')"
        >
          Download PDF
        </UButton>
      </div>
    </template>
  </AppDialog>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
import { computed, ref, watch } from 'vue'
import { useRuntimeConfig, useToast } from '#imports'

export type PrintTemplateId = 'ClassicHeirloom' | 'CompactPedigree' | 'GenerationalChart'
export type PaperSizeOption = 'A4' | 'Letter' | 'A3'
export type OrientationOption = 'Landscape' | 'Portrait'

export interface ExportNodeItem {
  id: string
  data?: {
    name?: string
    surname?: string
    spouseId?: string | null
    generation?: number
  }
}

export interface ExportEdgeItem {
  source: string
  target: string
}

const PRINT_TEMPLATES: Array<{
  id: PrintTemplateId
  label: string
  description: string
  generationsPerPage: number
}> = [
  {
    id: 'ClassicHeirloom',
    label: 'Classic Heirloom',
    description: 'Warm heritage cards with totems and dates',
    generationsPerPage: 3
  },
  {
    id: 'CompactPedigree',
    label: 'Compact Pedigree',
    description: 'Dense multi-generation layout for wider trees',
    generationsPerPage: 4
  },
  {
    id: 'GenerationalChart',
    label: 'Generational Chart',
    description: 'Grouped generation bands for wall/binder print',
    generationsPerPage: 2
  }
]

const isOpen = defineModel<boolean>('open', { default: false })

const props = withDefaults(
  defineProps<{
    treeId?: string | null
    treeName?: string
    nodes?: ExportNodeItem[]
    edges?: ExportEdgeItem[]
    apiEndpoint?: string
  }>(),
  {
    treeId: null,
    treeName: 'Family Tree',
    nodes: () => [],
    edges: () => [],
    apiEndpoint: '/api/tree/export'
  }
)

const toast = useToast()
const exportError = ref('')
const isExporting = ref<'Pdf' | 'Png' | null>(null)

const selectedTemplateId = ref<PrintTemplateId>('ClassicHeirloom')
const paperSize = ref<PaperSizeOption>('A4')
const orientation = ref<OrientationOption>('Landscape')
const rootPersonId = ref<string | null>(null)
const generation = ref<number | null>(null)

const paperSizeOptions = useLookupOptions<PaperSizeOption>('print-paper-sizes', ['A4', 'Letter', 'A3'])
const orientationOptions = useLookupOptions<OrientationOption>('print-orientations', ['Landscape', 'Portrait'])
const templateChoices = useLookupOptions<PrintTemplateId>('print-templates', PRINT_TEMPLATES.map(t => ({ value: t.id, label: t.label })))
const printTemplates = computed(() => templateChoices.value.flatMap(option => {
  const template = PRINT_TEMPLATES.find(item => item.id === option.value)
  return template ? [{ ...template, label: option.label }] : []
}))
watch([paperSizeOptions, orientationOptions, templateChoices], ([sizes, orientations, templates]) => {
  if (sizes[0] && !sizes.some(item => item.value === paperSize.value)) paperSize.value = sizes[0].value
  if (orientations[0] && !orientations.some(item => item.value === orientation.value)) orientation.value = orientations[0].value
  if (templates[0] && !templates.some(item => item.value === selectedTemplateId.value)) selectedTemplateId.value = templates[0].value
})
const activeTemplate = computed(
  () => printTemplates.value.find((t) => t.id === selectedTemplateId.value) ?? PRINT_TEMPLATES[0]!
)

const peopleList = computed(() =>
  props.nodes.map((n) => ({
    id: String(n.id),
    name: [n.data?.name, n.data?.surname].filter(Boolean).join(' ').trim() || 'Unnamed',
    spouseId: n.data?.spouseId ? String(n.data.spouseId) : null,
    generation: Number(n.data?.generation ?? 0)
  }))
)

const branchOptions = computed(() => [
  { label: 'Entire tree', value: null },
  ...peopleList.value.map((p) => ({
    label: `${p.name} (Gen ${p.generation + 1})`,
    value: p.id
  }))
])

const config = useRuntimeConfig()

const exportUrl = computed(() => {
  if (props.apiEndpoint && props.apiEndpoint !== '/api/tree/export') {
    return props.apiEndpoint
  }
  if (import.meta.dev) {
    return '/api/tree/export'
  }
  const base = String(config.public?.apiBase || '').replace(/\/+$/, '')
  return base ? `${base}/api/tree/export` : '/api/tree/export'
})

const generationOptions = computed(() => {
  const gens = Array.from(new Set(peopleList.value.map((p) => p.generation))).sort((a, b) => a - b)
  return [
    { label: 'All generations', value: null },
    ...gens.map((g) => ({ label: `Generation ${g + 1}`, value: g }))
  ]
})

const branchIdSet = computed<Set<string> | null>(() => {
  if (!rootPersonId.value) return null
  const adj = new Map<string, string[]>()
  const connect = (a: string, b: string) => {
    adj.set(a, [...(adj.get(a) ?? []), b])
    adj.set(b, [...(adj.get(b) ?? []), a])
  }
  for (const e of props.edges) connect(String(e.source), String(e.target))
  for (const p of peopleList.value) {
    if (p.spouseId) connect(p.id, p.spouseId)
  }

  const seen = new Set<string>()
  const queue = [rootPersonId.value]
  while (queue.length) {
    const cur = queue.shift()!
    if (!seen.add(cur)) continue
    for (const next of adj.get(cur) ?? []) {
      if (!seen.has(next)) queue.push(next)
    }
  }
  return seen
})

const filteredPeople = computed(() =>
  peopleList.value.filter((p) => {
    if (branchIdSet.value && !branchIdSet.value.has(p.id)) return false
    if (generation.value !== null && p.generation !== generation.value) return false
    return true
  })
)

const pageCount = computed(() => {
  const distinctGens = new Set(filteredPeople.value.map((p) => p.generation)).size
  if (distinctGens === 0) return 1
  return Math.max(1, Math.ceil(distinctGens / activeTemplate.value.generationsPerPage))
})

const scopeLabel = computed(() => {
  const parts: string[] = []
  if (rootPersonId.value) parts.push('Selected branch')
  if (generation.value !== null) parts.push(`Gen ${generation.value + 1}`)
  return parts.length ? parts.join(' · ') : 'Full tree'
})

watch(isOpen, (open) => {
  if (open) {
    exportError.value = ''
  }
})

function printTree() {
  window.print()
}

async function downloadExport(format: 'Pdf' | 'Png') {
  exportError.value = ''
  isExporting.value = format

  try {
    const res = await fetch(props.apiEndpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        treeId: props.treeId || null,
        format,
        paperSize: paperSize.value,
        orientation: orientation.value,
        template: selectedTemplateId.value,
        rootPersonId: rootPersonId.value || null,
        generation: generation.value,
        generationsPerPage: activeTemplate.value.generationsPerPage
      })
    })

    if (!res.ok) {
      throw new Error(`Export failed (${res.status})`)
    }

    const blob = await res.blob()
    const ext = format === 'Png' ? 'png' : 'pdf'
    const slug = (props.treeName || 'family-tree')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-|-$/g, '')

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slug || 'family-tree'}-${paperSize.value.toLowerCase()}.${ext}`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)

    toast.add({ title: `${format.toUpperCase()} ready`, color: 'success' })
  } catch (err: any) {
    exportError.value = err?.message || `Could not export ${format}.`
  } finally {
    isExporting.value = null
  }
}
</script>
