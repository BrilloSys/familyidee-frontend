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
          icon="i-lucide-printer"
          class="cursor-pointer"
          @click="printTree"
        >
          Print
        </UButton>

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

interface LookupOption<T extends string = string> {
  value: T
  label: string
}

interface PrintTemplateOption {
  id: PrintTemplateId
  label: string
  description: string
  generationsPerPage: number
}

const PRINT_TEMPLATES: PrintTemplateOption[] = [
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
    treeSelector?: string
  }>(),
  {
    treeId: null,
    treeName: 'Family Tree',
    nodes: () => [],
    edges: () => [],
    apiEndpoint: '/api/tree/export',
    treeSelector: '[data-tree-canvas], .tree-viewport, .vue-flow'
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
const templateChoices = useLookupOptions<PrintTemplateId>(
  'print-templates',
  PRINT_TEMPLATES.map((t) => ({ value: t.id, label: t.label }))
)

const printTemplates = computed<PrintTemplateOption[]>(() => {
  const choices = (templateChoices.value ?? []) as Array<LookupOption<PrintTemplateId>>
  return choices.flatMap((option) => {
    const template = PRINT_TEMPLATES.find((item) => item.id === option.value)
    return template ? [{ ...template, label: option.label }] : []
  })
})

watch([paperSizeOptions, orientationOptions, templateChoices], ([rawSizes, rawOrientations, rawTemplates]) => {
  const sizes = (rawSizes ?? []) as Array<LookupOption<PaperSizeOption>>
  const orientations = (rawOrientations ?? []) as Array<LookupOption<OrientationOption>>
  const templates = (rawTemplates ?? []) as Array<LookupOption<PrintTemplateId>>

  if (sizes[0] && !sizes.some((item) => item.value === paperSize.value)) {
    paperSize.value = sizes[0].value
  }
  if (orientations[0] && !orientations.some((item) => item.value === orientation.value)) {
    orientation.value = orientations[0].value
  }
  if (templates[0] && !templates.some((item) => item.value === selectedTemplateId.value)) {
    selectedTemplateId.value = templates[0].value
  }
})

const activeTemplate = computed<PrintTemplateOption>(
  () => printTemplates.value.find((t: PrintTemplateOption) => t.id === selectedTemplateId.value) ?? PRINT_TEMPLATES[0]!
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
  exportError.value = ''
  const canvasRoot = document.querySelector(props.treeSelector) as HTMLElement | null

  if (!canvasRoot) {
    exportError.value = 'Switch to the visual tree view first so the diagram can be printed.'
    return
  }

  const includedIds = new Set(filteredPeople.value.map((p) => p.id))
  const isFiltered = rootPersonId.value !== null || generation.value !== null

  const liveNodes = Array.from(
    canvasRoot.querySelectorAll('.vue-flow__node, [data-node-id], [data-person], .person-node')
  ) as HTMLElement[]
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const rootRect = canvasRoot.getBoundingClientRect()
  for (const el of liveNodes) {
    const id =
      el.getAttribute('data-id') ||
      el.getAttribute('data-node-id') ||
      el.getAttribute('data-person') ||
      ''
    if (isFiltered && id && !includedIds.has(id)) continue
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) continue
    minX = Math.min(minX, r.left - rootRect.left)
    minY = Math.min(minY, r.top - rootRect.top)
    maxX = Math.max(maxX, r.right - rootRect.left)
    maxY = Math.max(maxY, r.bottom - rootRect.top)
  }

  const clone = canvasRoot.cloneNode(true) as HTMLElement

  clone
    .querySelectorAll('.vue-flow__controls, .vue-flow__minimap, .vue-flow__background, .vue-flow__panel')
    .forEach((el) => el.remove())

  if (isFiltered) {
    clone.querySelectorAll('.vue-flow__node, [data-node-id], [data-person], .person-node').forEach((el) => {
      const id =
        el.getAttribute('data-id') ||
        el.getAttribute('data-node-id') ||
        el.getAttribute('data-person') ||
        ''
      if (id && !includedIds.has(id)) {
        ;(el as HTMLElement).style.display = 'none'
      }
    })
  }

  const headStyles = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map((el) => el.outerHTML)
    .join('\n')

  const pad = 48
  const hasBounds = Number.isFinite(minX) && Number.isFinite(minY) && maxX > minX && maxY > minY
  const contentWidth = hasBounds ? Math.ceil(maxX - minX + pad * 2) : Math.ceil(rootRect.width || 900)
  const contentHeight = hasBounds ? Math.ceil(maxY - minY + pad * 2) : Math.ceil(rootRect.height || 600)
  const offsetX = hasBounds ? Math.round(-minX + pad) : 0
  const offsetY = hasBounds ? Math.round(-minY + pad) : 0

  const pageSizeCss = `${paperSize.value.toLowerCase()} ${orientation.value.toLowerCase()}`
  const titleText = escapeHtml(props.treeName || 'Family Tree')
  const subtitleText = escapeHtml(`${scopeLabel.value} · ${filteredPeople.value.length} people`)

  const printWin = window.open('', '_blank', 'width=1200,height=850')
  if (!printWin) {
    exportError.value = 'Please allow pop-ups in your browser to print the family tree.'
    return
  }

  printWin.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${titleText}</title>
    ${headStyles}
    <style>
      @page {
        size: ${pageSizeCss};
        margin: 12mm;
      }
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      html, body {
        margin: 0;
        padding: 0;
        background: #FAF7F0 !important;
        color: #1F1A14;
      }
      .print-shell {
        width: 100%;
        min-height: 100vh;
        padding: 16px 20px;
        display: flex;
        flex-direction: column;
        background: #FAF7F0;
      }
      .print-header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        border-bottom: 1px solid #E2D7BD;
        padding-bottom: 8px;
        margin-bottom: 12px;
      }
      .print-header h1 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        color: #8A2E0F;
      }
      .print-header span {
        font-size: 12px;
        color: #6B5D43;
      }
      .tree-stage {
        position: relative;
        width: ${contentWidth}px;
        height: ${contentHeight}px;
        margin: auto;
        overflow: visible !important;
      }
      .tree-stage .tree-viewport,
      .tree-stage [data-tree-canvas],
      .tree-stage .vue-flow {
        width: 100% !important;
        height: 100% !important;
        overflow: visible !important;
      }
      .tree-stage .tree-world {
        transform: translate(${offsetX}px, ${offsetY}px) scale(1) !important;
        transform-origin: top left !important;
        overflow: visible !important;
      }
    </style>
  </head>
  <body>
    <div class="print-shell">
      <div class="print-header">
        <h1>${titleText}</h1>
        <span>${subtitleText}</span>
      </div>
      <div class="tree-stage">${clone.outerHTML}</div>
    </div>
  </body>
</html>`)

  printWin.document.close()
  printWin.focus()

  setTimeout(() => {
    printWin.print()
    printWin.close()
  }, 300)
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

async function downloadExport(format: 'Pdf' | 'Png') {
  exportError.value = ''
  isExporting.value = format

  try {
    const res = await fetch(exportUrl.value, {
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