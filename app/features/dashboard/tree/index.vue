<!-- <template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />

        <h1
          class="font-bold text-[#1F1A14] text-2xl leading-[1.15] tracking-[-0.025em]"
        >
          The Dlamini-Khumalo Tree
        </h1>
        <p class="text-[#535862] font-thin mt-1">
          9 members across three generations. Hover a person to add relatives.
        </p>
      </div>

      <top-header-buttons />
    </div>

    <div
      class="mt-5 shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] rounded"
    >
      <tree-component :show-dates="true" />
    </div>
  </div>
</template>

<script setup lang="ts">
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import TreeComponent from "~/components/TreeComponent.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import { useQuery } from '@tanstack/vue-query'
import useWretch from '~/composables/use-wretch'
import { treeApiFactory } from "./tree/api";

const { data: summary, isError } = treeApiFactory.queries.useDashboardSummary();



export interface DashboardSummary {
  user: { id: string; firstName: string; lastName: string; email: string }
  tree: {
    id: string
    name: string
    createdAt: string
    memberCount: number
    generationsCount: number
  } | null
  stats: { inYourTree: number; memoriesCount: number; pendingInvites: number }
}
const useDashboardSummary = () =>
  useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () =>
      useWretch('base').url('/api/dashboard/summary').get().json<DashboardSummary>(),
  })
 
</script> -->


<template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />

        <h1
          class="font-bold text-[#1F1A14] text-2xl 2xl:text-3xl leading-[1.15] tracking-[-0.025em]"
        >
          Welcome back<span v-if="summary">, {{ summary.user.firstName }}</span>
        </h1>
        <p class="text-[#535862]/70 font-thin mt-1">
          Here's what's new across your family tree
        </p>
      </div>

      <top-header-buttons />
    </div>

    <div v-if="isPending" class="mt-7.5 text-[#6B5D43]">
      Loading your dashboard…
    </div>

    <div
      v-else-if="isError"
      class="mt-7.5 border border-red-200 bg-red-50 text-red-700 rounded p-4 text-sm"
    >
      We couldn't load your dashboard. Please sign in again or refresh the page.
    </div>

    <template v-else>
      <!-- dashboard cards -->
      <div class="mt-7.5 w-full flex gap-5 justify-between flex-nowrap items-center">
        <div
          class="border border-[#E2D7BD] rounded h-auto w-1/3 bg-[#FFFCF6] p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
        >
          <p class="text-[#6B5D43] text-sm font-semibold">In your tree</p>

          <h1 class="text-[#1F1A14] my-2 text-3xl font-bold">
            {{ stats?.inYourTree ?? 0 }}
          </h1>

          <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
            across {{ generations }}
            {{ generations === 1 ? "generation" : "generations" }}
          </p>
        </div>

        <div
          class="border border-[#E2D7BD] rounded h-auto w-1/3 bg-[#FFFCF6] p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
        >
          <p class="text-[#6B5D43] text-sm font-semibold">Memories</p>

          <h1 class="text-[#1F1A14] my-2 text-3xl font-bold">
            {{ stats?.memoriesCount ?? 0 }}
          </h1>

          <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
            added so far
          </p>
        </div>

        <div
          class="border border-[#E2D7BD] rounded h-auto w-1/3 bg-[#FFFCF6] p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
        >
          <p class="text-[#6B5D43] text-sm font-semibold">Pending Invites</p>

          <h1 class="text-[#1F1A14] my-2 text-3xl font-bold">
            {{ stats?.pendingInvites ?? 0 }}
          </h1>

          <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
            awaiting reply
          </p>
        </div>
      </div>

      <!-- Tree card -->
      <div
        class="w-full bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-xs my-5 h-[50vh] max-h-[50vh] 2xl:h-[35vh] 2xl:max-h-[35vh] overflow-y-hidden"
      >
        <div class="flex p-4 justify-between items-center">
          <div>
            <h1 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
              {{ tree?.name }}
            </h1>
            <p class="text-[#6B5D43] text-xs">
              Started {{ createdLabel }} · {{ tree?.memberCount ?? 0 }}
              {{ tree?.memberCount === 1 ? "member" : "members" }} ·
              {{ generations }}
              {{ generations === 1 ? "generation" : "generations" }}
            </p>
          </div>
  <UButton
            to="/tree"
            class="bg-[#FBF6EE] text-sm flex justify-between items-center gap-x-1.5 rounded-3xl px-4 border hover:bg-white border-[#C8B98F] text-[#1F1A14]"
            :icon="ChevronsUpDown"
          >
            Open tree
          </UButton>
          <UButton
            to="/tree"
            class="bg-[#FBF6EE] text-sm flex justify-between items-center gap-x-1.5 rounded-3xl px-4 border hover:bg-white border-[#C8B98F] text-[#1F1A14]"
            :icon="ChevronsUpDown"
          >
            Open tree
          </UButton>
        </div>

        <tree-component :show-dates="true" />
      </div>

      <!-- Suggested next -->
      <div
        class="w-full bg-[#FFFCF6] p-5 border border-[#E2D7BD] rounded shadow-xs"
      >
        <p
          class="font-semibold tracking-[0.16em] font-mono text-xs text-[#B8431A] mb-2"
        >
          SUGGESTED NEXT
        </p>
        <h1
          class="font-bold text-[#5A2308] leading-6 text-xl tracking-[-0.01em]"
        >
          {{ suggestion.title }}
        </h1>
        <p class="text-[#6B5D43] text-sm mt-3">
          {{ suggestion.body }}
        </p>

        <div class="flex justify-start items-center gap-x-2.5 mt-7">
        <UButton @click="isOpen = true" class="bg-[#B8431A] flex justify-between items-center gap-x-1.5 text-sm rounded-3xl text-white px-4" icon="i-lucide-plus">
            Add Person
        </UButton>
        </div>
      </div>
       <add-person-dialog v-model:open="isOpen" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Plus, ChevronsUpDown } from "lucide-vue-next";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import TreeComponent from "~/components/TreeComponent.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import { treeApiFactory } from "~/features/dashboard/tree/api";
import AddPersonDialog from "~/components/Dialogs/AddPersonDialog.vue";
import { ref } from 'vue';

const {
  data: summary,
  isPending,
  isError,
} = treeApiFactory.queries.useDashboardSummary();

const tree = computed(() => summary.value?.tree ?? null);
const stats = computed(() => summary.value?.stats);
const generations = computed(() => tree.value?.generationsCount ?? 0);

const createdLabel = computed(() =>
  tree.value
    ? new Date(tree.value.createdAt).toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : ""
);

const isOpen = ref<boolean>(false)
// Simple next-step prompt until the full tree-progress logic exists
const suggestion = computed(() => {
  const members = tree.value?.memberCount ?? 0;
  if (members <= 1) {
    return {
      title: "Add your parents to start your tree.",
      body: "Your tree begins with you. Add your mother and father, then build outwards to siblings, grandparents and partners.",
    };
  }
  return {
    title: "Add another relative to grow your tree.",
    body: "Add a sibling, grandparent or partner to keep building out the generations.",
  };
});
</script>