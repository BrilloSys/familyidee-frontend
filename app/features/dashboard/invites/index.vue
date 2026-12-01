<template>
  <div class="h-full w-full">
    <div class="flex justify-between items-start">
      <div>
        <bread-crumb />

        <h1
          class="font-bold text-[#1F1A14] text-2xl leading-[1.15] tracking-[-0.025em]"
        >
          Family Invites
        </h1>
        <p class="text-[#535862] font-thin mt-1">
          Invite your relatives to fill in their own branches and add memories
        </p>
      </div>

      <top-header-buttons />
    </div>

    <!-- Invite Form Card -->
    <form
      @submit.prevent="handleSendInvite"
      class="mt-10 border border-[#E2D7BD] rounded bg-[#FFFCF6] p-4 text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
    >
      <div class="flex justify-between items-center gap-x-3">
        <div class="w-4/6">
          <label class="text-xs font-semibold text-[#1F1A14]">
            Invite by email
          </label>
          <UInput
            v-model="inviteEmail"
            type="email"
            required
            placeholder="name@familyid.co.za"
            class="w-full mt-1"
            :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
          />
        </div>

        <div class="w-3/6">
          <label class="text-xs font-semibold text-[#1F1A14]">Role</label>
          <USelect
            v-model="selectedRole"
            :items="roleItems"
            value-key="value"
            label-key="label"
            class="w-full mt-1"
            :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
          />
        </div>

        <div class="w-1/6">
          <label class="invisible block text-xs">Send</label>
          <UButton
            type="submit"
            :loading="isSending"
            class="bg-[#B8431A] hover:bg-[#9E3714] w-full mt-1 flex justify-center items-center gap-x-2 text-xs rounded-3xl text-white cursor-pointer"
            icon="i-lucide-plus"
          >
            Send invite
          </UButton>
        </div>
      </div>

      <p v-if="feedbackMessage" class="text-xs mt-2 text-[#5A2308] font-medium">
        {{ feedbackMessage }}
        <a
          v-if="devLinkHref"
          :href="devLinkHref"
          target="_blank"
          rel="noopener noreferrer"
          class="underline ml-1 text-[#B8431A] hover:text-[#9E3714]"
        >
          Open invite link
        </a>
      </p>

      <div class="text-[#6B5D43] text-sm bg-[#F5EEDF] px-3 py-3.5 mt-5">
        <b class="text-[#1F1A14] capitalize">{{ selectedRole }}</b> -
        {{ roleDescriptions[selectedRole] }}
      </div>
    </form>

    <!-- Family Members Table Card -->
    <div
      class="mt-10 border border-[#E2D7BD] rounded bg-[#FFFCF6] text-left shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
    >
      <div class="p-4 flex justify-start items-center gap-x-3">
        <h1 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
          Family members
        </h1>

        <UBadge
          :ui="{ base: 'text-[10px] rounded-xl bg-[#F5DCC9] text-[#B8431A]' }"
        >
          {{ tableData.length }} members
        </UBadge>
      </div>

      <UTable
        :data="tableData"
        :columns="columns"
        :loading="isLoadingMembers"
        class="w-full"
        :ui="{
          thead: 'bg-[#F5EEDF]',
          th: 'text-[#6B5D43] font-semibold text-xs uppercase',
          td: 'py-3',
          tr: 'border-b border-[#E2D7BD]',
          tbody: 'divide-y-[1px] divide-[#E2D7BD]',
        }"
      >
        <!-- PERSON column -->
        <template #person-cell="{ row }">
          <div class="flex items-center gap-3">
            <UAvatar :src="row.original.person.avatar" size="lg" />
            <div>
              <p class="font-medium text-[#1F1A14]">
                {{ row.original.person.name }}
              </p>
              <small class="text-[#6B5D43]">
                {{ row.original.person.email }}
              </small>
            </div>
          </div>
        </template>

        <!-- ROLE column -->
        <template #role-cell="{ row }">
          <p class="text-[#1F1A14] capitalize">
            {{ row.original.role }}
          </p>
        </template>

        <!-- TOTEM column -->
        <template #totem-cell="{ row }">
          <div class="flex justify-start items-center gap-x-1">
            <Bird :size="16" class="text-[#6B5D43]" />
            <p class="text-[#6B5D43] text-sm font-thin italic">
              {{ row.original.totem }}
            </p>
          </div>
        </template>

        <!-- STATUS column -->
        <template #status-cell="{ row }">
          <UBadge
            :color="statusColor[row.original.status?.toLowerCase() as Status] ?? 'neutral'"
            variant="soft"
            class="capitalize"
            :ui="{ base: 'rounded-xl border-none' }"
          >
            {{ row.original.status }}
          </UBadge>
        </template>

        <!-- ACTIVITY column -->
        <template #activity-cell="{ row }">
          <span class="text-[#6B5D43] text-sm">
            {{ row.original.activity }}
          </span>
        </template>

        <!-- ACTIONS column -->
        <template #actions-cell="{ row }">
          <div v-if="!row.original.isOwner" class="flex items-center gap-2">
            <UButton
              v-if="row.original.status?.toLowerCase() === 'pending'"
              icon="i-lucide-send"
              size="xs"
              color="neutral"
              variant="outline"
              title="Resend invite"
              @click="handleResend(row.original)"
              :ui="{ base: 'p-2' }"
            />

            <UButton
              v-if="row.original.status?.toLowerCase() === 'awaiting_approval'"
              icon="i-lucide-check"
              size="xs"
              color="primary"
              variant="soft"
              title="Approve member"
              aria-label="Approve member"
              :loading="approvingId === row.original.id"
              @click="handleApproveMember(row.original)"
              :ui="{ base: 'p-2' }"
            />

            <UButton
              icon="i-lucide-pencil"
              size="xs"
              color="neutral"
              variant="outline"
              title="Cycle role"
              @click="handleEdit(row.original)"
              :ui="{ base: 'p-2' }"
            />

            <UButton
              icon="i-lucide-trash-2"
              size="xs"
              color="neutral"
              variant="outline"
              title="Remove member"
              @click="handleDelete(row.original)"
              :ui="{ base: 'p-2' }"
            />
          </div>
        </template>
      </UTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { Bird } from "lucide-vue-next";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import { useRuntimeConfig } from "#app";

type RoleValue = "editor" | "contributor" | "storyteller";
type Status = "active" | "pending" | "awaiting_approval" | "inactive";

interface ApiMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  isOwner: boolean;
  invitedAt: string;
  joinedAt?: string | null;
  inviteExpiresAt?: string | null;
}

interface MemberRow {
  id: string;
  isOwner: boolean;
  person: {
    name: string;
    avatar: string;
    email: string;
  };
  role: string;
  totem: string;
  status: string;
  activity: string;
}

const config = useRuntimeConfig();
const apiBase = (config.public?.apiBase as string | undefined)?.replace(/\/$/, "") ?? "";

const inviteEmail = ref("");
const selectedRole = ref<RoleValue>("storyteller");
const isSending = ref(false);
const isLoadingMembers = ref(false);
const feedbackMessage = ref("");
const devAcceptUrl = ref("");
const approvingId = ref<string | null>(null);

const devLinkHref = computed(() => {
  const url = devAcceptUrl.value.trim();
  return /^https?:\/\//i.test(url) ? url : "";
});

const roleItems = [
  { label: "Editor", value: "editor" },
  { label: "Contributor", value: "contributor" },
  { label: "Storyteller", value: "storyteller" },
];

const roleDescriptions: Record<RoleValue, string> = {
  storyteller:
    "can add memories & tag people, but can’t edit the tree structure. Best for grandparents.",
  contributor:
    "can add relatives and memories to help grow branches across the tree.",
  editor:
    "can edit family details, update relationships, and manage tree entries.",
};

const columns = [
  { accessorKey: "person", header: "Person" },
  { accessorKey: "role", header: "Role" },
  { accessorKey: "totem", header: "Totem" },
  { accessorKey: "status", header: "Status" },
  { accessorKey: "activity", header: "Activity" },
  { accessorKey: "actions", header: "" },
];

const statusColor: Record<Status, "success" | "warning" | "info" | "error"> = {
  active: "success",
  pending: "warning",
  awaiting_approval: "info",
  inactive: "error",
};

const tableData = ref<MemberRow[]>([]);

function formatActivity(member: ApiMember): string {
  const normalizedStatus = member.status?.toLowerCase();
  const dateStr = normalizedStatus === "active" && member.joinedAt
    ? member.joinedAt
    : member.invitedAt;
  if (!dateStr) return "—";

  const date = new Date(dateStr);
  const label = normalizedStatus === "active" ? "Joined" : "Invited";
  return `${label} ${date.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
  })}`;
}

function mapMemberToRow(member: ApiMember, index: number): MemberRow {
  return {
    id: member.id,
    isOwner: member.isOwner,
    person: {
      name: member.name || member.email,
      avatar: `https://i.pravatar.cc/40?u=${encodeURIComponent(member.email || String(index))}`,
      email: member.email,
    },
    role: member.role,
    totem: member.isOwner ? "Founder" : "—",
    status: member.status,
    activity: formatActivity(member),
  };
}

async function fetchMembers() {
  isLoadingMembers.value = true;
  try {
    const data = await $fetch<ApiMember[]>(`${apiBase}/api/invites/members`, {
      credentials: "include",
    });
    tableData.value = (data ?? []).map(mapMemberToRow);
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Could not load family members.";
  } finally {
    isLoadingMembers.value = false;
  }
}

async function handleApproveMember(row: MemberRow) {
  approvingId.value = row.id;
  feedbackMessage.value = "";
  try {
    await $fetch(`${apiBase}/api/invites/members/${row.id}/approve`, {
      method: "POST",
      credentials: "include",
    });
    feedbackMessage.value = `Approved ${row.person.name}.`;
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Failed to approve member.";
  } finally {
    approvingId.value = null;
  }
}

async function handleSendInvite() {
  if (!inviteEmail.value.trim()) return;

  isSending.value = true;
  feedbackMessage.value = "";
  devAcceptUrl.value = "";
  try {
    const res = await $fetch<{ message?: string; devAcceptUrl?: string }>(
      `${apiBase}/api/invites`,
      {
        method: "POST",
        credentials: "include",
        body: {
          email: inviteEmail.value.trim(),
          role: selectedRole.value,
        },
      }
    );

    inviteEmail.value = "";
    devAcceptUrl.value = res?.devAcceptUrl ?? "";
    feedbackMessage.value = res?.message ?? "Invite sent.";

    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Failed to send invite.";
  } finally {
    isSending.value = false;
  }
}

async function handleResend(row: MemberRow) {
  feedbackMessage.value = "";
  devAcceptUrl.value = "";
  try {
    const res = await $fetch<{ message?: string; devAcceptUrl?: string }>(
      `${apiBase}/api/invites/members/${row.id}/resend`,
      {
        method: "POST",
        credentials: "include",
      }
    );
    devAcceptUrl.value = res?.devAcceptUrl ?? "";
    feedbackMessage.value = res?.message ?? `Resent invite to ${row.person.email}.`;
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Could not resend invite.";
  }
}

async function handleEdit(row: MemberRow) {
  const nextRoleMap: Record<string, RoleValue> = {
    storyteller: "contributor",
    contributor: "editor",
    editor: "storyteller",
  };
  const nextRole = nextRoleMap[row.role.toLowerCase()] ?? "storyteller";

  feedbackMessage.value = "";
  try {
    await $fetch(`${apiBase}/api/invites/members/${row.id}`, {
      method: "PUT",
      credentials: "include",
      body: { role: nextRole },
    });
    feedbackMessage.value = `Updated ${row.person.name}'s role to ${nextRole}.`;
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Could not update member role.";
  }
}

async function handleDelete(row: MemberRow) {
  feedbackMessage.value = "";
  try {
    await $fetch(`${apiBase}/api/invites/members/${row.id}`, {
      method: "DELETE",
      credentials: "include",
    });
    feedbackMessage.value = `Removed ${row.person.name}.`;
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Could not remove member.";
  }
}

onMounted(() => {
  fetchMembers();
});
</script>