<template>
    <div class="flex justify-end items-center gap-x-2">
         <UButton
            @click="isExportModalOpen = true"
            class="bg-[#FBF6EE] text-sm flex justify-between items-center gap-x-1.5 rounded-3xl px-4 border hover:bg-white border-[#C8B98F] text-[#1F1A14] cursor-pointer"
            icon="i-lucide-upload"
        >
            Export
        </UButton>

        <UButton class="bg-[#FBF6EE] text-sm flex justify-between items-center gap-x-1.5 rounded-3xl px-4 border hover:bg-white border-[#C8B98F] text-[#1F1A14]" icon="i-lucide-upload">
            Import GEDCOM
        </UButton>

        <UButton @click="isOpen = true" class="bg-[#B8431A] flex justify-between items-center gap-x-1.5 text-sm rounded-3xl text-white px-4" icon="i-lucide-plus">
            Add Person
        </UButton>
    </div>

    <add-person-dialog v-model:open="isOpen" />
    <ShareFamilyModal
        v-model:open="isExportModalOpen"
        :tree-id="treeId ?? null"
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
import { useRuntimeConfig,useRoute } from '#imports';
const props = defineProps<{
    treeId?: string | null;
    treeName?: string;
    nodes?: any[];
    edges?: any[];
}>();

// defineProps<{
//     treeId?: string | null;
//     treeName?: string;
//     nodes?: any[];
//     edges?: any[];
// }>();
const config = useRuntimeConfig();
const isOpen = ref<boolean>(false)
const isExportModalOpen = ref(false)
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