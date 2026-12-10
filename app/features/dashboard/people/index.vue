
<template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />
        <h1 class="font-bold text-[#1F1A14] text-2xl leading-[1.15] tracking-[-0.025em]">
          Everyone in the tree
        </h1>
        <p class="text-[#535862] font-thin mt-1">
          {{ people?.length ?? 0 }} {{ people?.length === 1 ? "person" : "people" }} in your tree.
        </p>
      </div>

      <top-header-buttons />
    </div>

    <UInput
      v-model="search"
      icon="i-lucide-search"
      placeholder="Search by name or relationship"
      class="w-full md:w-80 mt-6"
    />

    <div v-if="isPending" class="mt-8 text-[#6B5D43]">Loading people…</div>
    <div v-else-if="isError" class="mt-8 text-red-600 text-sm">
      We couldn't load your people. Please refresh or sign in again.
    </div>
    <div v-else-if="filtered.length === 0" class="mt-8 text-[#6B5D43]">
      {{ search ? "No one matches your search." : "No one in your tree yet." }}
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-3 2xl:grid-cols-4 gap-5 mt-6">
      <div
        v-for="p in filtered"
        :key="p.id"
        role="button"
        tabindex="0"
        @click="openPerson(p.id)"
        @keydown.enter="openPerson(p.id)"
        class="group border cursor-pointer border-[#E2D7BD] hover:border-[#C8B98F] transition-colors rounded h-auto bg-[#FFFCF6] p-4 shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex justify-between items-center gap-x-3"
      >
        <div class="flex items-center gap-x-3">
          <UAvatar class="w-14 h-14" :alt="fullName(p)" />

          <div class="text-sm">
            <p class="text-[#1F1A14] text-md font-bold">{{ fullName(p) }}</p>
            <p class="text-[#6B5D43] text-xs">{{ label(p) }}</p>
            <p class="font-thin text-[#9B8B6A] text-xs mt-2">{{ years(p) }}</p>
          </div>
        </div>

        <UIcon
          v-if="canEdit"
          name="i-lucide-pencil"
          class="w-4 h-4 text-[#9B8B6A] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
        />
      </div>
    </div>

    <person-details-dialog
      v-model:open="isOpen"
      :person-id="selectedPersonId"
      :tree-id="tree?.treeId ?? null"
      :can-edit="canEdit"
    />
  </div>
</template>

<script setup lang="ts">
import { formatBirthDate } from '~/utils/birthDate'
import { computed, ref } from "vue";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import PersonDetailsDialog from "~/components/Dialogs/PersonDetailsDialog.vue";
import { treeApiFactory } from "~/features/dashboard/tree/api";
import type { PersonListItem } from "~/features/dashboard/tree/api/types";

const { data: people, isPending, isError } = treeApiFactory.queries.usePeople();

const { data: tree } = treeApiFactory.queries.useTree();
const canEdit = computed(() => !!tree.value?.permissions?.canEditOfficialRecords);

const search = ref("");
const isOpen = ref(false);
const selectedPersonId = ref<string | null>(null);

const fullName = (p: PersonListItem) => `${p.firstName} ${p.lastName}`.trim();
const label = (p: PersonListItem) => p.relationLabel ?? "Family member";

const years = (p: PersonListItem) => {
  const birth = formatBirthDate(p);
  if (birth && p.deathYear) return `${birth} – ${p.deathYear}`;
  if (birth) return p.isLiving ? `Born ${birth}` : `${birth} – ?`;
  if (p.deathYear) return `Died ${p.deathYear}`;
  return "Dates not added";
};

function openPerson(id: string): void {
  selectedPersonId.value = id;
  isOpen.value = true;
}

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  const list = people.value ?? [];
  if (!q) return list;
  return list.filter((p) =>
    `${fullName(p)} ${label(p)}`.toLowerCase().includes(q)
  );
});
</script>