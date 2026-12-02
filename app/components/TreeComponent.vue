<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { Handle, Position, VueFlow, useVueFlow } from '@vue-flow/core'
import { Background } from '@vue-flow/background'
import { Controls } from '@vue-flow/controls'
import '@vue-flow/core/dist/style.css'
import '@vue-flow/core/dist/theme-default.css'
import '@vue-flow/controls/dist/style.css'

export interface TreeLocation {
  id: string
  city?: string | null
  country?: string | null
  countryCode?: string | null
  latitude?: number | null
  longitude?: number | null
  type?: number
}

export interface TreePersonNodeData {
  name?: string
  surname?: string
  yearOfBirth?: string
  yearOfDeath?: string | null
  isSelf?: boolean
  gender?: string | null
  totemKey?: string | null
  spouseId?: string | null
  lineageSide?: string | null
  generation?: number
  relationLabel?: string
  locations?: TreeLocation[]
  isCouple?: boolean
  dimmed?: boolean
  selected?: boolean
}

export interface TreeFlowNode {
  id: string
  type?: string
  position: { x: number; y: number }
  data: TreePersonNodeData
  style?: Record<string, any>
}

export interface TreeFlowEdge {
  id: string
  source: string
  target: string
  sourceHandle?: string
  targetHandle?: string
  type?: string
  relationType?: string
  style?: Record<string, any>
}

export interface TreeApiResponse {
  treeId: string
  treeName: string
  role: string
  nodes: TreeFlowNode[]
  edges: TreeFlowEdge[]
}

export type ViewMode = 'linked' | 'tree' | 'stacked'
type LineageSideFilter = 'all' | 'Maternal' | 'Paternal'

interface LayoutUnit {
  members: TreeFlowNode[]
}

const props = withDefaults(
  defineProps<{
    apiBase?: string
    selectedPersonId?: string | null
    colGap?: number
    rowHeight?: number
    sidePad?: number
    topPad?: number
  }>(),
  {
    apiBase: '/api/tree',
    selectedPersonId: null,
    colGap: 210,
    rowHeight: 165,
    sidePad: 80,
    topPad: 60
  }
)

const emit = defineEmits<{
  selectPerson: [personId: string]
  treeLoaded: [payload: TreeApiResponse]
  viewChange: [mode: ViewMode]
}>()

const { fitView } = useVueFlow()

const loading = ref(false)
const errorMessage = ref<string | null>(null)
const treeName = ref<string>('Family structure')
const rawNodes = ref<TreeFlowNode[]>([])
const rawEdges = ref<TreeFlowEdge[]>([])

const viewMode = ref<ViewMode>('linked')
const selectedGeneration = ref<number | null>(null)
const lineageSideFilter = ref<LineageSideFilter>('all')
const highlightSideOnly = ref<boolean>(false)
const tracedPersonId = ref<string | null>(null)
const hiddenByCollapse = ref<Set<string>>(new Set())

const generations = computed<number[]>(() => {
  const set = new Set<number>()
  for (const n of rawNodes.value) {
    set.add(Number(n.data?.generation ?? 0))
  }
  return Array.from(set).sort((a, b) => a - b)
})

const tracedBranchIds = computed<Set<string> | null>(() => {
  const rootId = tracedPersonId.value || props.selectedPersonId
  if (!rootId) return null

  const nodeMap = new Map(rawNodes.value.map((n) => [String(n.id), n]))
  if (!nodeMap.has(String(rootId))) return null

  const adjacency = new Map<string, string[]>()
  const addLink = (a: string, b: string) => {
    const listA = adjacency.get(a) ?? []
    listA.push(b)
    adjacency.set(a, listA)

    const listB = adjacency.get(b) ?? []
    listB.push(a)
    adjacency.set(b, listB)
  }

  for (const e of rawEdges.value) {
    addLink(String(e.source), String(e.target))
  }

  for (const n of rawNodes.value) {
    const spouseId = n.data?.spouseId ? String(n.data.spouseId) : null
    if (spouseId && nodeMap.has(spouseId)) {
      addLink(String(n.id), spouseId)
    }
  }

  const visited = new Set<string>()
  const queue: string[] = [String(rootId)]

  while (queue.length > 0) {
    const current = queue.shift()!
    if (visited.has(current)) continue
    visited.add(current)

    for (const nextId of adjacency.get(current) ?? []) {
      if (!visited.has(nextId)) {
        queue.push(nextId)
      }
    }
  }

  return visited
})

function buildGenerationUnits(rowNodes: TreeFlowNode[], pairSpouses: boolean): LayoutUnit[] {
  if (!pairSpouses) {
    return rowNodes.map((node) => ({ members: [node] }))
  }

  const byId = new Map(rowNodes.map((n) => [String(n.id), n]))
  const visited = new Set<string>()
  const units: LayoutUnit[] = []

  for (const node of rowNodes) {
    const id = String(node.id)
    if (visited.has(id)) continue

    const spouseId = node.data?.spouseId ? String(node.data.spouseId) : null
    if (spouseId && byId.has(spouseId) && !visited.has(spouseId)) {
      const spouseNode = byId.get(spouseId)!
      visited.add(id)
      visited.add(spouseId)
      units.push({ members: [node, spouseNode] })
    } else {
      visited.add(id)
      units.push({ members: [node] })
    }
  }

  return units
}

const layoutResult = computed(() => {
  const mode = viewMode.value
  const sideFilter = lineageSideFilter.value === 'all' ? null : lineageSideFilter.value
  const genFilter = selectedGeneration.value
  const branchSet = tracedBranchIds.value
  const pairSpouses = mode === 'linked'

  const matchesSide = (n: TreeFlowNode): boolean => {
    if (!sideFilter) return true
    return String(n.data?.lineageSide ?? '').toLowerCase() === sideFilter.toLowerCase()
  }

  const visibleNodes = rawNodes.value.filter((n) => {
    const id = String(n.id)
    if (hiddenByCollapse.value.has(id)) return false
    if (genFilter !== null && Number(n.data?.generation ?? 0) !== genFilter) return false
    if (sideFilter && highlightSideOnly.value && !matchesSide(n)) return false
    return true
  })

  const byGen = new Map<number, TreeFlowNode[]>()
  for (const n of visibleNodes) {
    const g = Number(n.data?.generation ?? 0)
    if (!byGen.has(g)) byGen.set(g, [])
    byGen.get(g)!.push(n)
  }

  const unitsByGen = new Map<number, LayoutUnit[]>()
  let maxUnitsInRow = 1

  for (const [g, rowNodes] of byGen.entries()) {
    const units = buildGenerationUnits(rowNodes, pairSpouses)
    unitsByGen.set(g, units)
    if (units.length > maxUnitsInRow) {
      maxUnitsInRow = units.length
    }
  }

  const effectiveRowHeight = mode === 'stacked' ? Math.max(props.rowHeight * 0.85, 135) : props.rowHeight
  const unitGap = pairSpouses ? Math.max(props.colGap * 1.4, 300) : Math.max(props.colGap, 195)
  const partnerOffsetX = 165
  const positionedById = new Map<string, TreeFlowNode>()

  for (const [g, units] of unitsByGen.entries()) {
    const rowWidth = units.length * unitGap
    const totalWidth = maxUnitsInRow * unitGap
    const startX =
      mode === 'stacked'
        ? props.sidePad
        : props.sidePad + Math.max(0, (totalWidth - rowWidth) / 2)
    const y = props.topPad + g * effectiveRowHeight

    units.forEach((unit, uIdx) => {
      const baseX = startX + uIdx * unitGap

      unit.members.forEach((member, mIdx) => {
        const id = String(member.id)
        const sideMismatch = sideFilter ? !matchesSide(member) : false
        const branchMismatch = branchSet ? !branchSet.has(id) : false
        const isDimmed = Boolean(sideMismatch || branchMismatch)
        const isSelected = Boolean(
          (tracedPersonId.value && tracedPersonId.value === id) ||
            (props.selectedPersonId && props.selectedPersonId === id)
        )

        positionedById.set(id, {
          ...member,
          type: 'person',
          position: {
            x: baseX + mIdx * partnerOffsetX,
            y
          },
          data: {
            ...member.data,
            isCouple: pairSpouses && unit.members.length === 2,
            dimmed: isDimmed,
            selected: isSelected
          },
          style: {
            ...(member.style ?? {}),
            opacity: isDimmed ? 0.28 : 1,
            transition: 'opacity 160ms ease'
          }
        })
      })
    })
  }

  const visibleIds = new Set(positionedById.keys())
  const combinedEdges: TreeFlowEdge[] = [...rawEdges.value]
  const existingEdgeKeys = new Set(
    combinedEdges.map((e) => `${e.source}->${e.target}:${e.relationType ?? 'parent'}`)
  )

  for (const node of positionedById.values()) {
    const spouseId = node.data?.spouseId ? String(node.data.spouseId) : null
    if (!spouseId || !visibleIds.has(spouseId)) continue
    const a = String(node.id) < spouseId ? String(node.id) : spouseId
    const b = String(node.id) < spouseId ? spouseId : String(node.id)
    const key = `${a}->${b}:spouse`
    if (!existingEdgeKeys.has(key)) {
      existingEdgeKeys.add(key)
      combinedEdges.push({
        id: `spouse-${a}-${b}`,
        source: a,
        target: b,
        sourceHandle: 'right',
        targetHandle: 'left',
        type: 'step',
        relationType: 'spouse'
      })
    }
  }

  const edges: TreeFlowEdge[] = combinedEdges
    .filter((e) => visibleIds.has(String(e.source)) && visibleIds.has(String(e.target)))
    .map((e) => {
      const isSpouse = e.relationType === 'spouse'
      const sourceDimmed = Boolean(positionedById.get(String(e.source))?.data?.dimmed)
      const targetDimmed = Boolean(positionedById.get(String(e.target))?.data?.dimmed)
      const edgeDimmed = sourceDimmed && targetDimmed

      return {
        ...e,
        sourceHandle: e.sourceHandle ?? (isSpouse ? 'right' : 'bottom'),
        targetHandle: e.targetHandle ?? (isSpouse ? 'left' : 'top'),
        type: 'step',
        style: {
          stroke: isSpouse ? '#94a3b8' : '#64748b',
          strokeWidth: isSpouse ? 1.5 : 1.75,
          strokeDasharray: isSpouse ? '4 3' : undefined,
          opacity: edgeDimmed ? 0.22 : 1
        }
      }
    })

  return {
    nodes: Array.from(positionedById.values()),
    edges
  }
})

const renderedNodes = computed(() => layoutResult.value.nodes)
const renderedEdges = computed(() => layoutResult.value.edges)

function initials(data?: TreePersonNodeData): string {
  const f = (data?.name ?? '').trim()[0] ?? ''
  const l = (data?.surname ?? '').trim()[0] ?? ''
  return (f + l).toUpperCase() || '?'
}

function fullName(data?: TreePersonNodeData): string {
  return [data?.name, data?.surname].filter(Boolean).join(' ') || 'Unnamed'
}

function lifeSpan(data?: TreePersonNodeData): string {
  const birth = data?.yearOfBirth?.trim()
  const death = data?.yearOfDeath?.trim()
  if (birth && death) return `b. ${birth}–${death}`
  if (birth) return `b. ${birth}`
  if (death) return `d. ${death}`
  return ''
}

function setViewMode(mode: ViewMode) {
  viewMode.value = mode
  emit('viewChange', mode)
  requestAnimationFrame(() => {
    fitView({ padding: 0.2 })
  })
}

async function loadTree() {
  loading.value = true
  errorMessage.value = null

  try {
    const res = await fetch(`${props.apiBase}?includeLocations=true`, {
      credentials: 'include'
    })
    if (!res.ok) {
      throw new Error(`Failed to load tree (${res.status})`)
    }
    const data: TreeApiResponse = await res.json()
    treeName.value = data.treeName || 'Family structure'
    rawNodes.value = data.nodes ?? []
    rawEdges.value = data.edges ?? []
    emit('treeLoaded', data)

    requestAnimationFrame(() => {
      fitView({ padding: 0.2 })
    })
  } catch (err: any) {
    errorMessage.value = err?.message ?? 'Unable to load family tree.'
  } finally {
    loading.value = false
  }
}

function handleNodeClick(event: { node: TreeFlowNode }) {
  const id = String(event.node.id)
  tracedPersonId.value = tracedPersonId.value === id ? null : id
  emit('selectPerson', id)
}

function resetFilters() {
  viewMode.value = 'linked'
  selectedGeneration.value = null
  lineageSideFilter.value = 'all'
  highlightSideOnly.value = false
  tracedPersonId.value = null
  hiddenByCollapse.value = new Set()
  fitView({ padding: 0.2 })
}

watch(lineageSideFilter, (val) => {
  if (val === 'all') {
    highlightSideOnly.value = false
  }
})

onMounted(() => {
  loadTree()
})

defineExpose({
  reload: loadTree,
  resetFilters,
  setViewMode
})
</script>

<template>
  <div class="flex h-[680px] w-full flex-col rounded-xl border border-slate-200 bg-white">
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
      <div class="flex flex-wrap items-center gap-3">
        <div>
          <p class="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
            Relationships
          </p>
          <h2 class="text-base font-semibold text-slate-900">
            {{ treeName }}
          </h2>
        </div>

        <div
          class="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-medium"
          role="group"
          aria-label="Tree view mode"
        >
          <button
            type="button"
            class="rounded-md px-2.5 py-1 transition"
            :class="
              viewMode === 'linked'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            "
            @click="setViewMode('linked')"
          >
            Linked view
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1 transition"
            :class="
              viewMode === 'tree'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            "
            @click="setViewMode('tree')"
          >
            Family tree
          </button>
          <button
            type="button"
            class="rounded-md px-2.5 py-1 transition"
            :class="
              viewMode === 'stacked'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            "
            @click="setViewMode('stacked')"
          >
            Stacked
          </button>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <select
          v-model="selectedGeneration"
          aria-label="Filter by generation"
          class="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option :value="null">All generations</option>
          <option v-for="g in generations" :key="g" :value="g">
            Generation {{ g + 1 }}
          </option>
        </select>

        <select
          v-model="lineageSideFilter"
          aria-label="Filter by lineage side"
          class="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="all">All sides</option>
          <option value="Maternal">Maternal</option>
          <option value="Paternal">Paternal</option>
        </select>

        <button
          v-if="lineageSideFilter !== 'all'"
          type="button"
          class="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium transition"
          :class="highlightSideOnly ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'"
          @click="highlightSideOnly = !highlightSideOnly"
        >
          {{ highlightSideOnly ? 'Side only' : 'Dim others' }}
        </button>

        <button
          v-if="tracedPersonId"
          type="button"
          class="rounded-md border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          @click="tracedPersonId = null"
        >
          Clear trace
        </button>

        <button
          type="button"
          class="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          @click="resetFilters"
        >
          Reset
        </button>
      </div>
    </div>

    <div v-if="errorMessage" class="p-4 text-sm text-red-600">
      {{ errorMessage }}
    </div>

    <div v-else class="relative min-h-0 flex-1">
      <div
        v-if="loading"
        class="flex h-full items-center justify-center text-sm text-slate-500"
      >
        Loading family tree...
      </div>

      <VueFlow
        v-else
        :nodes="renderedNodes"
        :edges="renderedEdges"
        :default-edge-options="{ type: 'step' }"
        fit-view-on-init
        class="h-full w-full"
        @node-click="handleNodeClick"
      >
        <template #node-person="{ data }">
          <div
            class="min-w-[148px] rounded-lg border bg-white px-3 py-2 text-left shadow-xs transition"
            :class="
              data?.selected
                ? 'border-slate-900 ring-2 ring-slate-900/15'
                : 'border-slate-200 hover:border-slate-400'
            "
          >
            <Handle id="top" type="target" :position="Position.Top" class="!h-1.5 !w-1.5 !bg-slate-400" />
            <Handle id="left" type="target" :position="Position.Left" class="!h-1.5 !w-1.5 !bg-slate-400" />
            <Handle id="right" type="source" :position="Position.Right" class="!h-1.5 !w-1.5 !bg-slate-400" />
            <Handle id="bottom" type="source" :position="Position.Bottom" class="!h-1.5 !w-1.5 !bg-slate-400" />

            <div class="flex items-center gap-2">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-semibold text-slate-700"
              >
                {{ initials(data) }}
              </span>
              <div class="min-w-0">
                <p class="truncate text-xs font-semibold text-slate-900">
                  {{ fullName(data) }}
                </p>
                <p v-if="lifeSpan(data)" class="text-[11px] text-slate-500">
                  {{ lifeSpan(data) }}
                </p>
                <p v-if="data?.relationLabel" class="truncate text-[10px] font-medium text-slate-400">
                  {{ data.relationLabel }}
                </p>
              </div>
            </div>
          </div>
        </template>

        <Background :gap="18" :size="1" />
        <Controls />
      </VueFlow>
    </div>
  </div>
</template>