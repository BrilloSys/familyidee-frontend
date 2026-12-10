<template>
    <div class="w-full lg:w-auto flex flex-wrap justify-start lg:justify-end items-center gap-2">
        <UButton
            @click="isExportModalOpen = true"
            class="bg-[var(--portal-panel)] text-xs sm:text-sm inline-flex items-center justify-center gap-x-1.5 rounded-3xl px-3 sm:px-4 py-2 border hover:bg-white border-[var(--portal-border-strong)] text-[var(--portal-ink)] cursor-pointer whitespace-nowrap"
            icon="i-lucide-upload"
        >
            Export
        </UButton>

        <UButton
            class="bg-[var(--portal-panel)] text-xs sm:text-sm inline-flex items-center justify-center gap-x-1.5 rounded-3xl px-3 sm:px-4 py-2 border hover:bg-white border-[var(--portal-border-strong)] text-[var(--portal-ink)] cursor-pointer whitespace-nowrap"
            icon="i-lucide-upload"
        >
            Import GEDCOM
        </UButton>

        <UButton
            v-if="!hideAdd && relativeTarget && graph?.permissions?.canEditOfficialRecords"
            @click="isOpen = true"
            class="bg-[var(--portal-accent)] text-xs sm:text-sm inline-flex items-center justify-center gap-x-1.5 rounded-3xl px-3 sm:px-4 py-2 text-white cursor-pointer whitespace-nowrap"
            icon="i-lucide-plus"
        >
            Add Person
        </UButton>
    </div>

    <add-person-dialog v-if="!hideAdd" v-model:open="isOpen" :relative-to="relativeTarget" />
    <ShareFamilyModal
        v-model:open="isExportModalOpen"
        :tree-id="resolvedTreeId"
        :tree-name="treeName ?? 'Family Tree'"
        :nodes="nodes ?? []"
        :edges="edges ?? []"
        :api-endpoint="exportEndpoint"
    />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import AddPersonDialog from '../Dialogs/AddPersonDialog.vue';
import ShareFamilyModal from '~/components/ShareFamilyModal.vue';
import { useRuntimeConfig, useRoute } from '#imports';
import { treeApiFactory } from '~/features/dashboard/tree/api';

const props = defineProps<{
    treeId?: string | null;
    treeName?: string;
    nodes?: any[];
    edges?: any[];
    hideAdd?: boolean;
}>();

const config = useRuntimeConfig();
const isOpen = ref<boolean>(false);
const isExportModalOpen = ref(false);
const { data: graph } = treeApiFactory.queries.useTree();
const relativeTarget = computed(() => {
    const viewer = graph.value?.nodes.find(node => node.id === graph.value?.viewerId);
    return viewer ? {
        id: viewer.id, name: [viewer.data.name, viewer.data.surname].filter(Boolean).join(' '),
        totemKey: viewer.data.totemKey, profileImageUrl: viewer.data.profileImageUrl,
        motherId: viewer.data.motherId, fatherId: viewer.data.fatherId,
    } : undefined;
});

const exportEndpoint = computed(() => {
    const base = String(config.public?.apiBase || '').replace(/\/+$/, '');
    return base ? `${base}/api/tree/export` : '/api/tree/export';
});

const route = useRoute();
const resolvedTreeId = computed(() => {
    if (props.treeId) return props.treeId;
    const paramId = route.params.id ?? route.params.treeId ?? route.query.treeId;
    return typeof paramId === 'string' && paramId.trim() ? paramId : null;
});
</script>
