<template>
  <FamilyExplorer :initial-mode="initialMode" :illustrative="illustrative" embedded-in-portal />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { definePageMeta, useRoute } from '#imports'
import { dashboardTreeMeta, isTreeMode } from '~/features/dashboard/tree/dashboard-tree.meta'
import FamilyExplorer from '~/features/dashboard/tree/index.vue'

const route = useRoute()
const initialMode = computed(() => isTreeMode(route.query.mode) ? route.query.mode : 'linked')
const illustrative = computed(() => import.meta.dev && route.query.demo === '1')

definePageMeta({
  layout: dashboardTreeMeta.layout,
  explorerWorkspace: dashboardTreeMeta.explorerWorkspace,
})
</script>
