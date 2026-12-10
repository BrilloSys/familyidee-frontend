
<template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />
        <h1 class="font-bold text-[#1F1A14] text-2xl leading-[1.15] tracking-[-0.025em]">
          Change Requests
        </h1>
        <p class="text-[#535862] font-thin mt-1">
          Review proposed changes before they become part of the official family tree.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <button
          type="button"
          class="bg-[#B8431A] text-sm rounded-3xl text-white px-6 py-2.5 cursor-pointer disabled:opacity-50"
          :disabled="loading"
          @click="fetchRequests"
        >
          {{ loading ? "Loading..." : "Refresh" }}
        </button>
        <top-header-buttons />
      </div>
    </div>

    <div class="w-3/4 mt-6 bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]">
      <div class="flex justify-between items-center px-5 py-4 border-b border-[#E2D7BD]">
        <div>
          <h2 class="text-[#1F1A14] font-semibold text-base">
            Pending approvals
          </h2>
          <p class="text-[#9B8B6A] text-xs mt-1">
            Changes submitted by members of your family tree.
          </p>
        </div>

        <span class="rounded-full bg-[#F4EBD5] text-[#8A2E0F] text-xs font-semibold px-3 py-1">
          {{ requests.length }} pending
        </span>
      </div>

      <div v-if="loading" class="px-5 py-8 text-sm text-[#9B8B6A]">
        Loading change requests...
      </div>

      <div v-else-if="pageError" class="px-5 py-6 text-sm text-red-600">
        {{ pageError }}
        <button
          type="button"
          class="block mt-3 text-[#B8431A] underline"
          @click="fetchRequests"
        >
          Try again
        </button>
      </div>

      <div v-else-if="!requests.length" class="px-5 py-10 text-center">
        <div class="text-[#9B8B6A] text-3xl mb-3">✓</div>
        <p class="text-[#1F1A14] font-semibold">You're all caught up</p>
        <p class="text-[#9B8B6A] text-sm mt-1">
          There are no pending change requests to review.
        </p>
      </div>

      <div v-else class="divide-y divide-[#E2D7BD]">
        <article
          v-for="request in requests"
          :key="request.id"
          class="p-5"
        >
          <div class="flex justify-between items-start gap-4">
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <h3 class="text-[#1F1A14] font-semibold">
                  {{ formatTargetType(request.targetType, request.proposedChanges) }}
                </h3>
                <span class="rounded-full bg-[#F4EBD5] text-[#8A2E0F] text-xs px-2.5 py-1">
                  Pending
                </span>
              </div>

              <p class="text-[#6B5D43] text-sm mt-1">
                Submitted by
                <span class="font-semibold text-[#1F1A14]">
                  {{ requesterName(request) }}
                </span>
              </p>

              <p class="text-[#9B8B6A] text-xs mt-1">
                {{ formatDateTime(request.createdAt) }}
              </p>
            </div>
          </div>

          <div class="mt-4 rounded-lg border border-[#E2D7BD] bg-[#FBF6EE] p-4">
            <p class="text-[#6B5D43] text-xs font-semibold uppercase tracking-wide mb-3">
              Proposed changes
            </p>

            <div v-if="getChanges(request).length" class="space-y-3">
              <div
                v-for="change in getChanges(request)"
                :key="change.key"
                class="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-3 text-sm"
              >
                <p class="text-[#6B5D43] font-medium">
                  {{ formatFieldName(change.key) }}
                </p>
                <p class="text-[#1F1A14] break-words whitespace-pre-wrap">
                  {{ formatValue(change.value) }}
                </p>
              </div>
            </div>

            <p v-else class="text-[#9B8B6A] text-sm">
              No proposal details were included.
            </p>
          </div>

          <div v-if="actionError[request.id]" class="text-red-600 text-xs mt-3">
            {{ actionError[request.id] }}
          </div>

          <div class="flex justify-end gap-2 mt-4">
            <button
              type="button"
              class="px-4 py-2 text-sm rounded border border-[#D8B8A8] text-[#A33A20] hover:bg-[#FCEDE7] cursor-pointer disabled:opacity-50"
              :disabled="processingId === request.id"
              @click="reviewDecision = { request, approved: false }"
            >
              Reject
            </button>

            <button
              type="button"
              class="px-4 py-2 text-sm rounded bg-[#1F1A14] text-[#FFFCF6] hover:bg-[#403528] cursor-pointer disabled:opacity-50"
              :disabled="processingId === request.id"
              @click="reviewDecision = { request, approved: true }"
            >
              {{ processingId === request.id ? "Processing..." : "Approve" }}
            </button>
          </div>
        </article>
      </div>
    </div>
    <AppDialog :open="!!reviewDecision" :title="reviewDecision?.approved ? 'Approve change request?' : 'Reject change request?'"
      size="small" :busy="!!processingId" @update:open="$event || (reviewDecision = null)">
      <template #body>
        <p class="text-sm">{{ reviewDecision?.approved
          ? 'Approving this request applies the changes to the family tree.'
          : 'Rejecting this request closes it and keeps the current family records.' }}</p>
      </template>
      <template #footer>
        <UButton type="button" variant="ghost" color="neutral" :disabled="!!processingId" @click="reviewDecision = null">Cancel</UButton>
        <UButton type="button" :loading="!!processingId" class="dialog-primary" @click="reviewRequest">
          {{ reviewDecision?.approved ? 'Approve change' : 'Reject change' }}
        </UButton>
      </template>
    </AppDialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";

interface ChangeRequestItem {
  id: string;
  targetType?: string | number | null;
  targetId?: string | null;
  treeId?: string | null;
  requestedByUserId?: string | null;
  requestedByName?: string | null;
  requesterName?: string | null;
  createdAt?: string | null;
  proposedChanges?: Record<string, any> | string | null;
}

interface ProposedChange {
  key: string;
  value: any;
}

const requests = ref<ChangeRequestItem[]>([]);
const loading = ref(false);
const pageError = ref("");
const processingId = ref<string | null>(null);
const actionError = ref<Record<string, string>>({});

async function fetchRequests() {
  loading.value = true;
  pageError.value = "";

  try {
    const response = await fetch("/api/changerequests/pending", {
      credentials: "include",
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(errorBody || `Could not load requests (${response.status}).`);
    }

    const data = await response.json();

    requests.value = Array.isArray(data)
      ? data
      : Array.isArray(data.requests)
        ? data.requests
        : Array.isArray(data.items)
          ? data.items
          : [];
  } catch (error: any) {
    pageError.value = error?.message || "Could not load pending change requests.";
  } finally {
    loading.value = false;
  }
}

const reviewDecision = ref<{ request: ChangeRequestItem; approved: boolean } | null>(null);

async function reviewRequest() {
  if (!reviewDecision.value || processingId.value) return;
  const { request, approved } = reviewDecision.value;
  if (!request.id) return;

  processingId.value = request.id;
  actionError.value[request.id] = "";

  try {
    const response = await fetch(
      `/api/changerequests/${encodeURIComponent(request.id)}/review`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          approved,
          reviewNote: approved ? "Approved" : "Rejected",
        }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(errorBody || `Could not review request (${response.status}).`);
    }

    await fetchRequests();
  } catch (error: any) {
    actionError.value[request.id] =
      error?.message || "Could not process this request.";
  } finally {
    reviewDecision.value = null;
    processingId.value = null;
  }
}

function parsePayload(request: ChangeRequestItem): Record<string, any> {
  let payload = request.proposedChanges;

  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      return { details: payload };
    }
  }

  return payload && typeof payload === "object" ? payload : {};
}

function getChanges(request: ChangeRequestItem): ProposedChange[] {
  const payload = parsePayload(request);

  // Clan proposals store their actual fields inside payload.clan.
  if (payload.operation === "UpdateClan" && payload.clan) {
    return Object.entries(payload.clan).map(([key, value]) => ({
      key,
      value,
    }));
  }

  // Handle other proposals that may have nested person or relationship data.
  const nestedData =
    payload.person ??
    payload.relationship ??
    payload;

  return Object.entries(nestedData)
    .filter(([key]) => key !== "operation")
    .map(([key, value]) => ({ key, value }));
}

function requesterName(request: ChangeRequestItem): string {
  return (
    request.requestedByName ||
    request.requesterName ||
    "Family member"
  );
}

function formatTargetType(
  value?: string | number | null,
  proposedChanges?: ChangeRequestItem["proposedChanges"]
): string {
  let payload = proposedChanges;

  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = null;
    }
  }

  if ((payload as any)?.operation === "UpdateClan") {
    return "Clan details";
  }

  if (value === null || value === undefined) {
    return "Family tree change";
  }

  return String(value)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ");
}

function formatFieldName(value: string): string {
  const labels: Record<string, string> = {
    name: "Clan name",
    primaryTotem: "Primary totem",
    secondaryTotems: "Secondary totems",
    origin: "Origin",
    history: "History",
    praises: "Praises",
    praiseAudioUrl: "Praise audio",
    gender: "Gender",
    dateOfBirth: "Date of birth",
    dateOfDeath: "Date of death",
    biography: "Biography",
    relationshipType: "Relationship",
    lineageSide: "Family lineage",
  };

  if (labels[value]) return labels[value];

  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/^./, character => character.toUpperCase());
}

function formatValue(value: any): string {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "Not provided";
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .map(([key, item]) => `${formatFieldName(key)}: ${formatValue(item)}`)
      .join("\n");
  }

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  return String(value);
}

function formatDateTime(value?: string | null): string {
  if (!value) return "";

  const normalized = /([zZ]|[+-]\d{2}:?\d{2})$/.test(value)
    ? value
    : `${value}Z`;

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

onMounted(fetchRequests);
</script>
