<template>
    <div class="portal-shell min-h-screen w-full lg:flex" :data-portal-theme="theme">
        <Aside />

        <div v-if="isExplorerWorkspace" class="min-w-0 flex-1">
            <slot />
        </div>
        <main v-else class="min-w-0 flex-1 overflow-x-clip px-4 pb-8 pt-4 sm:px-6 lg:px-8 lg:pt-7">
            <div class="mx-auto w-full max-w-[1440px] min-w-0">
                <slot />
            </div>
        </main>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useHead, useRoute, useState } from '#imports'
import Aside from '~/components/Dashboard/Aside.vue'
import type { ExplorerTheme } from '~/features/dashboard/tree/api/types'

const route = useRoute()
const isExplorerWorkspace = computed(() => route.meta.explorerWorkspace === true)
const theme = useState<ExplorerTheme>('family-explorer-theme', () => 'familyid')
useHead(() => ({ htmlAttrs: { 'data-portal-theme': theme.value } }))
</script>

<style scoped>
.portal-shell {
    background: var(--portal-page);
}
</style>
