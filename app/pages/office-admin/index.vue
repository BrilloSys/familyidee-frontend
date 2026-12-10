<template>
  <OfficeAdminPage />
</template>

<script setup lang="ts">
import OfficeAdminPage from '~/features/auth/office-admin/index.vue'

definePageMeta({
  layout: 'dashboard',
  officeWorkspace: true,
})
</script>
