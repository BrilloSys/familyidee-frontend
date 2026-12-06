<template>
  <div class="h-full w-full overflow-x-hidden">
    <div class="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-start">
      <div class="min-w-0">
        <bread-crumb />
        <h1
          class="font-bold text-[#1F1A14] text-2xl 2xl:text-3xl leading-[1.15] tracking-[-0.025em] mt-1"
        >
          Welcome back, {{ summary?.user?.firstName }}
        </h1>
        <p class="text-[#535862]/70 font-thin mt-1 text-sm sm:text-base">
          Heres what's new across your family tree
        </p>
      </div>

      <div class="w-full lg:w-auto flex flex-wrap items-center gap-2">
        <top-header-buttons
          :tree-id="activeTreeId"
          :tree-name="summary?.tree?.name ?? 'Family Tree'"
        />
      </div>
    </div>

    <!-- dashboard cards -->
    <div
      class="mt-6 w-full grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 items-stretch"
    >
      <div
        class="border border-[#E2D7BD] rounded h-auto bg-[#FFFCF6] p-3.5 sm:p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex flex-col justify-between"
      >
        <p class="text-[#6B5D43] text-xs sm:text-sm font-semibold">In your tree</p>

        <h1 class="text-[#1F1A14] my-2 text-2xl sm:text-3xl font-bold">
          {{ summary?.stats?.inYourTree ?? 0 }}
        </h1>

        <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
          {{ summary?.tree?.generationsCount ?? 0 }}
          {{ summary?.tree?.generationsCount === 1 ? "generation" : "generations" }}
        </p>
      </div>

      <div
        class="border border-[#E2D7BD] rounded h-auto bg-[#FFFCF6] p-3.5 sm:p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex flex-col justify-between"
      >
        <p class="text-[#6B5D43] text-xs sm:text-sm font-semibold">Memories</p>

        <h1 class="text-[#1F1A14] my-2 text-2xl sm:text-3xl font-bold">
          {{ summary?.stats?.memoriesCount ?? 0 }}
        </h1>

        <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
          {{ (summary?.stats?.memoriesCount ?? 0) > 0 ? "captured across generations" : "no memories yet" }}
        </p>
      </div>

      <NuxtLink
        to="/invites"
        class="border border-[#E2D7BD] rounded h-auto bg-[#FFFCF6] p-3.5 sm:p-4 text-left hover:bg-white shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex flex-col justify-between"
      >
        <p class="text-[#6B5D43] text-xs sm:text-sm font-semibold">Pending Invites</p>

        <h1 class="text-[#1F1A14] my-2 text-2xl sm:text-3xl font-bold">
          {{ summary?.stats?.pendingInvites ?? 0 }}
        </h1>

        <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
          {{ (summary?.stats?.pendingInvites ?? 0) > 0 ? "awaiting reply" : "all caught up" }}
        </p>
      </NuxtLink>

      <div
        class="border border-[#E2D7BD] rounded h-auto bg-[#FFFCF6] p-3.5 sm:p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex flex-col justify-between"
      >
        <p class="text-[#6B5D43] text-xs sm:text-sm font-semibold">Tree storage</p>

        <h1 class="text-[#1F1A14] my-2 text-2xl sm:text-3xl font-bold">...</h1>

        <p class="text-[#9B8B6A] text-xs flex items-center justify-start gap-2">
          3.1GB of 5GB
        </p>
      </div>
    </div>

    <!-- Tree + Coming up row -->
    <div
      class="w-full flex flex-col lg:flex-row justify-between items-stretch gap-5 my-5"
    >
      <div
        class="w-full lg:w-2/3 bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-xs flex flex-col overflow-hidden min-h-[320px] sm:min-h-[360px]"
      >
        <div class="flex flex-wrap p-4 justify-between items-center gap-3">
          <div class="min-w-0">
            <h1 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
              {{ summary?.tree?.name ?? "Your family tree" }}
            </h1>
            <p class="text-[#6B5D43] text-xs mt-0.5">
              Started {{ formattedTreeDate }} - {{ summary?.tree?.memberCount ?? 0 }}
              {{ summary?.tree?.memberCount === 1 ? "Member" : "Members" }} -
              {{ summary?.tree?.generationsCount ?? 0 }}
              {{ summary?.tree?.generationsCount === 1 ? "Generation" : "Generations" }}
            </p>
          </div>

          <UButton
            to="/tree"
            class="bg-[#FBF6EE] text-sm flex justify-between items-center gap-x-1.5 rounded-3xl px-4 border hover:bg-white border-[#C8B98F] text-[#1F1A14] shrink-0"
            :icon="ChevronsUpDown"
          >
            Open tree
          </UButton>
        </div>

        <div class="flex-1 min-h-[240px] overflow-hidden">
          <tree-component :show-dates="true" />
        </div>
      </div>

      <div
        class="w-full lg:w-1/3 bg-[#FFFCF6] border border-[#E2D7BD] py-5 rounded shadow-xs overflow-auto"
      >
        <div class="px-4">
          <h1 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
            Coming up
          </h1>
          <p class="text-[#6b5d43] text-xs">
            Birthdays & Anniversaries in the next 60 days
          </p>
        </div>

        <USeparator class="my-4" color="neutral" />

        <div class="mt-4">
          <p v-if="upcomingLoading" class="px-4 text-xs text-[#6b5d43]">
            Loading upcoming events...
          </p>

          <template v-else-if="upcomingMilestones.length">
            <template v-for="(item, index) in upcomingMilestones" :key="item.id">
              <UpcomingMilestoneItem
                :avatar-url="item.avatarUrl"
                :title="item.title"
                :event-label="item.eventLabel"
                :date-label="item.dateLabel"
                :days-until="item.daysUntil"
                class="cursor-pointer hover:bg-[#F5EEDF]/50 py-1 transition-colors"
                @click="handleMilestoneClick(item)"
              />

              <USeparator
                v-if="index < upcomingMilestones.length - 1"
                class="my-4"
                color="neutral"
              />
            </template>
          </template>

          <p v-else class="px-4 text-xs text-[#6b5d43]">
            No birthdays or anniversaries in the next 60 days.
          </p>
        </div>
      </div>
    </div>

    <!-- Activity + Suggested next row -->
    <div
      class="w-full flex flex-col lg:flex-row justify-between items-stretch gap-5 pb-6"
    >
      <div
        class="w-full lg:w-2/3 bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-xs overflow-auto"
      >
        <div class="flex px-4 sm:px-5 py-3 justify-between items-center">
          <h1 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
            Activity
          </h1>
          <NuxtLink
            to="/dashboard/activity"
            class="text-sm text-[#6B5D43] hover:text-[#1F1A14]"
          >
            View all
          </NuxtLink>
        </div>

        <USeparator class="mb-4" color="neutral" />

        <div v-if="activityPending" class="px-4 sm:px-5 pb-5 text-sm text-[#9B8B6A]">
          Loading activity...
        </div>

        <div
          v-else-if="!dashboardActivities.length"
          class="px-4 sm:px-5 pb-5 text-sm text-[#9B8B6A]"
        >
          No activity recorded yet for this tree.
        </div>

        <div v-else class="pb-4">
          <div
            v-if="dashboardActivities[0]"
            class="flex px-4 sm:px-5 justify-start items-start gap-x-3"
          >
            <UAvatar
              class="w-10 h-10 shrink-0"
              :src="dashboardActivities[0]?.avatarUrl || 'https://github.com/noook.png'"
              :alt="dashboardActivities[0]?.actorName || 'Family member'"
            />
            <div class="text-sm min-w-0">
              <p class="text-[#181D27] font-medium break-words">
                {{ dashboardActivities[0]?.message }}
              </p>
              <p class="text-[#9B8B6A] text-xs font-thin mt-0.5">
                {{ formatDateTime(dashboardActivities[0]?.createdAt) }}
              </p>
            </div>
          </div>

          <USeparator
            v-if="dashboardActivities[1]"
            class="my-4"
            color="neutral"
          />

          <div
            v-if="dashboardActivities[1]"
            class="flex px-4 sm:px-5 justify-start items-start gap-x-3"
          >
            <UAvatar
              class="w-10 h-10 shrink-0"
              :src="dashboardActivities[1]?.avatarUrl || 'https://github.com/noook.png'"
              :alt="dashboardActivities[1]?.actorName || 'Family member'"
            />
            <div class="text-sm min-w-0">
              <p class="text-[#181D27] font-medium break-words">
                {{ dashboardActivities[1]?.message }}
              </p>
              <p class="text-[#9B8B6A] text-xs font-thin mt-0.5">
                {{ formatDateTime(dashboardActivities[1]?.createdAt) }}
              </p>
            </div>
          </div>

          <USeparator
            v-if="dashboardActivities[2]"
            class="my-4"
            color="neutral"
          />

          <div
            v-if="dashboardActivities[2]"
            class="flex px-4 sm:px-5 justify-start items-start gap-x-3"
          >
            <UAvatar
              class="w-10 h-10 shrink-0"
              :src="dashboardActivities[2]?.avatarUrl || 'https://github.com/noook.png'"
              :alt="dashboardActivities[2]?.actorName || 'Family member'"
            />
            <div class="text-sm min-w-0">
              <p class="text-[#181D27] font-medium break-words">
                {{ dashboardActivities[2]?.message }}
              </p>
              <p class="text-[#9B8B6A] text-xs font-thin mt-0.5">
                {{ formatDateTime(dashboardActivities[2]?.createdAt) }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div
        class="w-full lg:w-1/3 bg-[#FFFCF6] p-4 sm:p-5 border border-[#E2D7BD] rounded shadow-xs flex flex-col justify-between"
      >
        <div>
          <p
            class="font-semibold tracking-[0.16em] font-mono text-xs text-[#B8431A] mb-2"
          >
            SUGGESTED NEXT
          </p>
          <h1
            class="font-bold text-[#5A2308] leading-6 text-lg sm:text-xl tracking-[-0.01em]"
          >
            Add your great-grandparents on your mother's side.
          </h1>
          <p class="text-[#6B5D43] text-sm mt-3">
            Vusi's parents are missing. Zanele mentioned them on her profile last
            week — you can pull names from her note.
          </p>
        </div>

        <div class="flex flex-wrap justify-start items-center gap-2.5 mt-6">
          <UButton
            @click="isOpen = true"
            class="bg-[#B8431A] flex justify-between items-center gap-x-1.5 text-sm rounded-3xl text-white px-4"
            icon="i-lucide-plus"
          >
            Add Person
          </UButton>
          <UButton
            class="bg-white flex justify-center p-2 text-sm rounded-md hover:bg-white text-[#414651] font-semibold"
          >
            Maybe Later
          </UButton>
        </div>
      </div>
    </div>

    <add-person-dialog v-model:open="isOpen" />
  </div>
</template>

<script setup lang="ts">
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import { ChevronsUpDown } from "lucide-vue-next";
import TreeComponent from "~/components/TreeComponent.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import UpcomingMilestoneItem from "~/components/UpcomingMilestoneItem.vue";
import { ref, computed, onMounted, watch } from "vue";
import { useRuntimeConfig } from "#app";
import { treeApiFactory } from "~/features/dashboard/tree/api";
import AddPersonDialog from "~/components/Dialogs/AddPersonDialog.vue";
import type { ShareContext } from "~/utils/shareTemplates";

const config = useRuntimeConfig();
const apiBase = (config.public?.apiBase as string | undefined)?.replace(/\/$/, "") ?? "";

const isOpen = ref<boolean>(false);
const { data: summary } = treeApiFactory.queries.useDashboardSummary();
const { mutateAsync: addPerson } = treeApiFactory.mutations.useAddPerson();

const isAddPersonOpen = ref(false);
const addError = ref("");
const newPerson = ref({
  firstName: "",
  lastName: "",
  relationType: "Parent" as const,
  birthDate: "",
});

const activeTreeId = computed(
  () => summary.value?.tree?.id ?? "a53e4a8a-c8c9-47cf-8b3c-ab57f745867b"
);

const formattedTreeDate = computed(() => {
  const raw = summary.value?.tree?.createdAt;
  if (!raw) return "Recently";
  return new Date(raw).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
});

interface ApiUpcomingEvent {
  id: string;
  memberId?: string | null;
  personName?: string | null;
  avatarUrl?: string | null;
  type: "birthday" | "anniversary" | "milestone" | string;
  title: string;
  subtitle?: string | null;
  eventDate: string;
  daysUntil: number;
  milestoneCount?: number | null;
}

export interface UpcomingMilestone {
  id: string;
  personId: string;
  title: string;
  eventLabel: string;
  dateLabel: string;
  daysUntil: number;
  avatarUrl?: string | null;
}

const upcomingMilestones = ref<UpcomingMilestone[]>([]);
const upcomingLoading = ref(false);

function formatShortDayMonth(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function buildEventLabel(ev: ApiUpcomingEvent): string {
  if (ev.type === "birthday") {
    return ev.milestoneCount
      ? `Birthday · Turning ${ev.milestoneCount}`
      : "Birthday";
  }

  if (ev.type === "anniversary") {
    return ev.milestoneCount
      ? `Anniversary · ${ev.milestoneCount} ${ev.milestoneCount === 1 ? "year" : "years"}`
      : "Anniversary";
  }

  return ev.subtitle || ev.type || "Milestone";
}

async function fetchUpcomingMilestones() {
  upcomingLoading.value = true;
  try {
    const res = await fetch(`${apiBase}/api/dashboard/upcoming?days=60`, {
      credentials: "include",
    });

    if (!res.ok) {
      const error = await res.text();

      console.error("Upcoming events API failed:", {
        status: res.status,
        error
      });

      upcomingMilestones.value = [];
      return;
    }

    const raw = await res.json();
    console.log("UPCOMING EVENTS RAW RESPONSE:", raw);
    const list: ApiUpcomingEvent[] = Array.isArray(raw) ? raw : (raw?.items ?? raw?.events ?? []);

    upcomingMilestones.value = list
      .map((ev) => ({
        id: ev.id,
        personId: ev.memberId ?? ev.id,
        title: ev.title || ev.personName || "Family member",
        eventLabel: buildEventLabel(ev),
        dateLabel: formatShortDayMonth(ev.eventDate),
        daysUntil: ev.daysUntil,
        avatarUrl: ev.avatarUrl ?? null,
      }))
      .sort((a, b) => a.daysUntil - b.daysUntil);
  } catch (err) {
    console.error("Failed to fetch upcoming milestones:", err);
    upcomingMilestones.value = [];
  } finally {
    upcomingLoading.value = false;
  }
}

const handleAddPerson = async () => {
  addError.value = "";
  try {
    await addPerson({
      firstName: newPerson.value.firstName,
      lastName: newPerson.value.lastName,
      relationType: newPerson.value.relationType,
      birthDate: newPerson.value.birthDate || null,
    });
    newPerson.value = {
      firstName: "",
      lastName: "",
      relationType: "Parent",
      birthDate: "",
    };
    isAddPersonOpen.value = false;
    await fetchUpcomingMilestones();
  } catch (err: any) {
    addError.value = err?.message || "Failed to add family member.";
  }
};

interface DashboardActivityItem {
  id: string;
  type: string;
  actorName: string;
  message: string;
  avatarUrl?: string | null;
  targetId?: string | null;
  createdAt: string;
}

const dashboardActivities = ref<DashboardActivityItem[]>([]);
const activityPending = ref(false);

function formatDateTime(value?: string | null): string {
  if (!value) return "";
  const normalized = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

async function loadDashboardActivities() {
  activityPending.value = true;
  try {
    const url = `${apiBase}/api/activity?treeId=${encodeURIComponent(activeTreeId.value)}&take=3`;
    const res = await fetch(url, { credentials: "include" });
    if (res.ok) {
      dashboardActivities.value = await res.json();
    }
  } finally {
    activityPending.value = false;
  }
}

watch(activeTreeId, (newId, oldId) => {
  if (newId && newId !== oldId) {
    fetchUpcomingMilestones();
    loadDashboardActivities();
  }
});

onMounted(() => {
  fetchUpcomingMilestones();
  loadDashboardActivities();
});

const shareOpen = ref(false);
const shareContext = ref<ShareContext>({});

function openShareForMilestone(item: UpcomingMilestone) {
  shareContext.value = {
    personName: item.title,
    eventLabel: item.eventLabel,
    dateLabel: item.dateLabel,
    daysUntil: item.daysUntil,
  };
  shareOpen.value = true;
}

const selectedPersonId = ref<string | null>(null);
const drawerOpen = ref(false);

function openPersonDrawer(personId: string) {
  selectedPersonId.value = personId;
  drawerOpen.value = true;
}

function handleMilestoneClick(item: UpcomingMilestone) {
  openPersonDrawer(item.personId);
}
</script>