<template>
    <DashboardMemories />
</template>

<script setup lang="ts">
import { definePageMeta } from '#imports'
import DashboardMemories from '~/features/memories/index.vue'

definePageMeta({ layout: 'dashboard' })
</script>
