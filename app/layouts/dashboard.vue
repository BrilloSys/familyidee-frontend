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
import { useRoute, useState } from '#imports'
import Aside from '~/components/Dashboard/Aside.vue'
import type { ExplorerTheme } from '~/features/dashboard/tree/api/types'

const route = useRoute()
const isExplorerWorkspace = computed(() => route.meta.explorerWorkspace === true)
const theme = useState<ExplorerTheme>('family-explorer-theme', () => 'familyid')
</script>

<style scoped>
.portal-shell {
    --portal-page: #fff;
    --portal-sidebar: #fff;
    --portal-border: #eae3d8;
    --portal-hover: #f4f4f5;
    --portal-active: #ffede5;
    --portal-ink: #1a1206;
    --portal-muted: #5c4b36;
    --portal-accent: #b53e0f;
    background: var(--portal-page);
}

.portal-shell[data-portal-theme='heritage'] {
    --portal-page: #fbf6ee;
    --portal-sidebar: #f4ebd5;
    --portal-border: #e2d7bd;
    --portal-hover: #eae0c6;
    --portal-active: #e7dcbc;
    --portal-ink: #1f1a14;
    --portal-muted: #6b5d43;
    --portal-accent: #8a2e0f;
}
</style>
