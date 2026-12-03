<template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />

        <h1
          class="font-bold text-[#1F1A14] text-2xl leading-[1.15] tracking-[-0.025em]"
        >
          Activity
        </h1>
        <p class="text-[#535862] font-thin mt-1">
          Every change anyone made to the tree, newest first.
        </p>
      </div>

      <div class="flex items-center gap-3">
        <!-- <button
          type="button"
          class="bg-[#B8431A] flex justify-between items-center gap-x-1.5 text-sm rounded-3xl text-white px-6 cursor-pointer"
          @click="showForm = !showForm"
        >
          {{ showForm ? "Close" : "Add activity" }}
        </button> -->
        <button
  type="button"
  class="bg-[#B8431A] flex justify-between items-center gap-x-1.5 text-sm rounded-3xl text-white px-6 py-2.5 cursor-pointer"
  @click="showForm = !showForm"
>
  {{ showForm ? "Close" : "Add activity" }}
</button>
        <top-header-buttons />
      </div>
    </div>

    <form
      v-if="showForm"
      class="w-3/4 p-5 mt-6 bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] space-y-3"
      @submit.prevent="submitActivity"
    >
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label class="block text-xs font-medium text-[#535862] mb-1">
            Actor name
          </label>
          <input
            v-model="actorName"
            type="text"
            placeholder="e.g. Sue"
            class="w-full px-3 py-2 text-sm bg-white border border-[#E2D7BD] rounded text-[#181D27]"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-[#535862] mb-1">
            Activity type
          </label>
          <select
            v-model="activityType"
            class="w-full px-3 py-2 text-sm bg-white border border-[#E2D7BD] rounded text-[#181D27]"
          >
            <option value="note">Note</option>
            <option value="member">Member update</option>
            <option value="memory">Memory</option>
          </select>
        </div>
      </div>

      <div>
        <label class="block text-xs font-medium text-[#535862] mb-1">
          Activity message
        </label>
        <input
          v-model="message"
          type="text"
          required
          placeholder="e.g. Added family gathering note"
          class="w-full px-3 py-2 text-sm bg-white border border-[#E2D7BD] rounded text-[#181D27]"
        />
      </div>

      <p v-if="formError" class="text-xs text-red-600">
        {{ formError }}
      </p>

      <div class="flex justify-end gap-2">
        <button
          type="submit"
          :disabled="submitting"
          class="px-4 py-2 text-sm font-medium rounded bg-[#1F1A14] text-[#FFFCF6] disabled:opacity-50 cursor-pointer"
        >
          {{ submitting ? "Saving..." : "Save activity" }}
        </button>
      </div>
    </form>

    <div
      class="w-3/4 py-5 mt-6 bg-[#FFFCF6] border border-[#E2D7BD] rounded h-full shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
    >
      <div v-if="pending" class="px-5 text-sm text-[#9B8B6A]">
        Loading activity...
      </div>

      <div
        v-else-if="!activities.length"
        class="px-5 text-sm text-[#9B8B6A]"
      >
        No activity recorded yet for this tree.
      </div>

      <template v-else>
        <div
          v-if="activities[0]"
          class="flex px-5 justify-start items-start gap-x-2"
        >
          <UAvatar
            class="w-10 h-10"
            :src="activities[0]?.avatarUrl || 'https://github.com/noook.png'"
            :alt="activities[0]?.actorName || 'Family member'"
          />
          <div class="text-sm">
            <p class="text-[#181D27] font-medium">
              {{ activities[0]?.message }}
            </p>
            <p class="text-[#9B8B6A] text-xs font-thin">
              {{ activities[0]?.createdAt }}
            </p>
          </div>
        </div>

        <USeparator v-if="activities[1]" class="my-4" color="neutral" />

        <div
          v-if="activities[1]"
          class="flex px-5 justify-start items-start gap-x-2"
        >
          <UAvatar
            class="w-10 h-10"
            :src="activities[1]?.avatarUrl || 'https://github.com/noook.png'"
            :alt="activities[1]?.actorName || 'Family member'"
          />
          <div class="text-sm">
            <p class="text-[#181D27] font-medium">
              {{ activities[1]?.message }}
            </p>
            <p class="text-[#9B8B6A] text-xs font-thin">
              {{ activities[1]?.createdAt }}
            </p>
          </div>
        </div>

        <USeparator v-if="activities[2]" class="my-4" color="neutral" />

        <div
          v-if="activities[2]"
          class="flex px-5 justify-start items-start gap-x-2"
        >
          <UAvatar
            class="w-10 h-10"
            :src="activities[2]?.avatarUrl || 'https://github.com/noook.png'"
            :alt="activities[2]?.actorName || 'Family member'"
          />
          <div class="text-sm">
            <p class="text-[#181D27] font-medium">
              {{ activities[2]?.message }}
            </p>
            <p class="text-[#9B8B6A] text-xs font-thin">
              {{ formatDateTime(activities[0]?.createdAt) }}
            </p>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";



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
interface ActivityFeedItem {
  id: string;
  type: string;
  actorName: string;
  message: string;
  avatarUrl?: string | null;
  targetId?: string | null;
  createdAt: string;
}

const treeId = "a53e4a8a-c8c9-47cf-8b3c-ab57f745867b";
const activities = ref<ActivityFeedItem[]>([]);
const pending = ref(false);

const showForm = ref(false);
const actorName = ref("");
const activityType = ref("note");
const message = ref("");
const submitting = ref(false);
const formError = ref("");

async function fetchActivities() {
  pending.value = true;
  try {
    const url = `/api/activity?treeId=${encodeURIComponent(treeId)}&take=3`;
    const res = await fetch(url, { credentials: "include" });
    if (res.ok) {
      activities.value = await res.json();
    }
  } finally {
    pending.value = false;
  }
}

async function submitActivity() {
  formError.value = "";
  const trimmedMessage = message.value.trim();
  if (!trimmedMessage) {
    formError.value = "Please enter an activity message.";
    return;
  }


  submitting.value = true;
  try {
    const res = await fetch("/api/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        treeId,
        type: activityType.value,
        actorName: actorName.value.trim() || "Family member",
        message: trimmedMessage,
      }),
    });

    if (!res.ok) {
      formError.value = "Could not save activity. Check backend logs or migration.";
      return;
    }

    message.value = "";
    showForm.value = false;
    await fetchActivities();
  } catch {
    formError.value = "Network error while saving activity.";
  } finally {
    submitting.value = false;
  }
}

onMounted(fetchActivities);
</script>