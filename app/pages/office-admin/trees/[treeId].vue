<template>
  <FamilyExplorer v-if="treeId" :key="treeId" :office-tree-id="treeId" initial-mode="tree" embedded-in-portal />
</template>

<script setup lang="ts">
import FamilyExplorer from '~/features/dashboard/tree/index.vue'

definePageMeta({
  layout: 'dashboard',
  explorerWorkspace: true,
  officeWorkspace: true,
  officeSection: 'trees',
})

const route = useRoute()
const treeId = computed(() => typeof route.params.treeId === 'string' ? route.params.treeId : undefined)
</script>
