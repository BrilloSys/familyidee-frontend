
<template>
  <div class="h-screen w-full">
    <VueFlow
      :nodes="displayNodes"
      v-model:edges="edges"
      class="bg-[#F5EEDF] border border-[#E2D7BD]"
      :fit-view-on-init="true"
      :node-types="nodeTypes"
      :default-edge-options="{ type: 'default', animated: false }"
      @node-click="onNodeClick"
      :nodes-draggable="false"
    />

    <person-details-dialog
      v-model:open="isOpen"
      :person-id="selectedPersonId"
      :tree-id="treeData?.treeId ?? null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, computed } from 'vue'
import {
  VueFlow,
  useVueFlow
} from '@vue-flow/core'
import type { Node } from '@vue-flow/core'
import PersonNode from './Nodes/PersonNode.vue'
import PersonDetailsDialog from './Dialogs/PersonDetailsDialog.vue'

import type {
  TreenNodeType
} from '~/features/dashboard/tree/api/types.js'

import { treeApiFactory } from '~/features/dashboard/tree/api'
import { filterByWildcard } from '~/utils/wildcardSearch'
import { useTreeSearch } from '~/composables/useTreeSearch'

const selectedPersonId = ref<string | null>(null)
const isOpen = ref(false)

const { searchQuery } = useTreeSearch()

function onNodeClick(event: any): void {
  selectedPersonId.value = event.node.id
  isOpen.value = true
}

const nodeTypes = {
  person: PersonNode
} as Record<string, any>

// Keep original API nodes separate from displayed nodes.
const originalNodes = ref<TreenNodeType[]>([])
const edges = ref<any[]>([])

const { fitView } = useVueFlow()

// Filter only the fields intended for searching.
const searchableRecords = computed(() =>
  originalNodes.value.map((node) => {
    const data = node.data as Record<string, any>

    return {
      name: data?.name ?? data?.firstName ?? '',
      surname: data?.surname ?? data?.lastName ?? '',
      totem: data?.totem ?? data?.totemName ?? ''
    }
  })
)

const matchingIndexes = computed(() => {
  const query = searchQuery.value.trim()

  if (!query) {
    return new Set(originalNodes.value.map((_, index) => index))
  }

  const matches = filterByWildcard(
    searchableRecords.value,
    query
  )

  return new Set(
    matches.map(record => searchableRecords.value.indexOf(record))
  )
})

// Keep every person visible, but highlight matches.
const displayNodes = computed(() =>
  originalNodes.value.map((node, index) => {
    const isMatch = matchingIndexes.value.has(index)
    const hasSearch = searchQuery.value.trim().length > 0

    return {
      ...node,
      style: {
        opacity: !hasSearch || isMatch ? 1 : 0.25,
        transition: 'opacity 180ms ease'
      }
    }
  })
)

// Fetch family tree.
const { data: treeData } = treeApiFactory.queries.useTree()

watch(
  treeData,
  async (newVal) => {
    if (!newVal) return

    originalNodes.value = (newVal.nodes ?? []).map((node: any) => ({
      ...node,
      id: String(node.id)
    }))

    edges.value = (newVal.edges ?? []).map((edge: any) => ({
      ...edge,
      id: String(edge.id),
      source: String(edge.source),
      target: String(edge.target),
      sourceHandle: edge.sourceHandle ?? 'bottom',
      targetHandle: edge.targetHandle ?? 'top',
      type: edge.type ?? 'default'
    }))

    await nextTick()

    fitView({
      padding: 0.2,
      duration: 300
    })
  },
  { immediate: true }
)
</script>
