<!-- <template>
  <div class="h-screen w-full">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      class="bg-[#F5EEDF] border border-[#E2D7BD]"
      :fit-view-on-init="true"
      :node-types="nodeTypes"
      @node-click="onNodeClick"
      :nodes-draggable="false"
    />

    <person-details-Dialog 
      v-model:open="isOpen"
      :person="selectedPerson"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  VueFlow,
  useVueFlow
} from '@vue-flow/core'
import PersonNode from './Nodes/PersonNode.vue'
import type { PersonNodeType, TreenNodeType } from '~/features/dashboard/tree/api/types.js'
import PersonDetailsDialog from './Dialogs/PersonDetailsDialog.vue'

const selectedPerson = ref<PersonNodeType | null>(null) // TODO: type for this
const isOpen = ref<boolean>(false)

function onNodeClick(event: any): void {
  console.log(event.node.data)

  selectedPerson.value = event.node.data
  isOpen.value = true
}



function onDragStop(event: any): void {
  // persist positions (critical for family trees)
  console.log(event.node.id, event.node.position)
}

// 1. Nodes
const nodeTypes = {
  person: PersonNode
} as Record<string, any>
const nodes = ref<TreenNodeType[]>([
  {
    id: 'Vusi',
    type: 'person',
    position: { x: 100, y: 100 },
    data: { 
      name: 'Vusi', 
      surname: 'Khumalo' ,
      yearOfBirth: '1960',
      yearOfDeath: '2026',
    }
  },
  {
    id: 'Zanele',
    type: 'person',
    position: { x: 250, y: 100 },
    data: { 
      name: 'Zanele', 
      surname: 'Khumalo' ,
      yearOfBirth: '1960',
      yearOfDeath: null,
    }
  },
  {
    id: 'Nomvula',
    type: 'person',
    position: { x: 200, y: 250 },
    data: { 
      name: 'Novula', 
      surname: 'Khumalo' ,
      yearOfBirth: '1960',
      yearOfDeath: null,
    }
  }
])

// 2. Edges (3 connections minimum requirement) -- aka connectors
const edges = ref([
  {
    id: 'e1',
    source: 'Vusi', // vusi
    target: 'Nomvula'
  },
  {
    id: 'e2',
    source: 'Zanele', // zanele
    target: 'Nomvula'
  }
])

const { fitView } = useVueFlow()

</script>

<!-- <template>
  <div class="h-screen w-full">
    <VueFlow
      v-model:nodes="nodes"
      v-model:edges="edges"
      class="bg-[#F5EEDF] border border-[#E2D7BD]"
      :fit-view-on-init="true"
      :node-types="nodeTypes"
      @node-click="onNodeClick"
      :nodes-draggable="false"
    />

    <person-details-Dialog 
      v-model:open="isOpen"
      :person="selectedPerson"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import {
  VueFlow,
  useVueFlow
} from '@vue-flow/core'
import PersonNode from './Nodes/PersonNode.vue'
import type { PersonNodeType, TreenNodeType } from '~/features/dashboard/tree/api/types.js'
import PersonDetailsDialog from './Dialogs/PersonDetailsDialog.vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'

const selectedPerson = ref<PersonNodeType | null>(null)
const isOpen = ref<boolean>(false)

const nodeTypes = {
  person: PersonNode
} as Record<string, any>
function onNodeClick(event: any): void {
  selectedPerson.value = event.node.data
  isOpen.value = true
}

const nodes = ref<TreenNodeType[]>([])
const edges = ref<any[]>([])

const { fitView } = useVueFlow()

// Fetch live tree data from GET /api/tree
const { data: treeData } = treeApiFactory.queries.useTree()

// Sync reactive query results into VueFlow's local refs and re-center the viewport
watch(
  treeData,
  async (newVal) => {
    if (!newVal) return
    nodes.value = newVal.nodes ?? []
    edges.value = newVal.edges ?? []

    await nextTick()
    fitView({ padding: 0.2 })
  },
  { immediate: true }
)
</script> --> 


<template>
  <div class="h-screen w-full">
    <VueFlow
      v-model:nodes="nodes"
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
/>

   
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import {
  VueFlow,
  useVueFlow
} from '@vue-flow/core'

import PersonNode from './Nodes/PersonNode.vue'
import PersonDetailsDialog from './Dialogs/PersonDetailsDialog.vue'

import type {
  PersonNodeType,
  TreenNodeType
} from '~/features/dashboard/tree/api/types.js'

import { treeApiFactory } from '~/features/dashboard/tree/api'

const selectedPersonId = ref<string | null>(null)
const isOpen = ref<boolean>(false)

function onNodeClick(event: any): void {
  selectedPersonId.value = event.node.id   // the node id is the person's id
  isOpen.value = true
}
// Custom node registration
const nodeTypes = {
  person: PersonNode
} as Record<string, any>

// Vue Flow data
const nodes = ref<TreenNodeType[]>([])
const edges = ref<any[]>([])

// Vue Flow instance
const { fitView } = useVueFlow()

// Fetch family tree
const { data: treeData } = treeApiFactory.queries.useTree()

watch(
  treeData,
  async (newVal) => {
    if (!newVal) return

    // Populate people
    nodes.value = (newVal.nodes ?? []).map((node: any) => ({
      ...node,
      id: String(node.id)
    }))

    // Populate family connections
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

    // Fit tree to viewport
    fitView({
      padding: 0.2,
      duration: 300
    })
  },
  { immediate: true }
)
</script>
