<template>
  <HomeFeature />
</template>

<script setup lang="ts">
import { definePageMeta } from '#imports'
import HomeFeature from '~/features/home/index.vue'
import pageMeta from '~/features/home/home-page.meta'

definePageMeta({ ...pageMeta })
</script>