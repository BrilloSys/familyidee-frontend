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
      <div class="flex flex-wrap lg:flex-nowrap justify-between items-end gap-3">
        <div class="w-full lg:w-3/12">
          <label class="text-xs font-semibold text-[#1F1A14]">
            Relative's name
          </label>
          <UInput
            v-model="inviteName"
            type="text"
            placeholder="e.g. Gogo Thandi"
            class="w-full mt-1"
            :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
          />
        </div>

        <div class="w-full lg:w-3/12">
          <label class="text-xs font-semibold text-[#1F1A14]">
            Email address
          </label>
          <UInput
            v-model="inviteEmail"
            aria-label="Email address"
            type="email"
            placeholder="name@familyid.co.za"
            class="w-full mt-1"
            :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
          />
        </div>
        
        <div class="w-full lg:w-3/12">
  <label class="text-xs font-semibold text-[#1F1A14]">
    WhatsApp number
  </label>
  <UInput
    v-model="invitePhoneNumber"
    type="tel"
    placeholder="e.g. 27821234567"
    class="w-full mt-1"
    :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
  />
</div>

        <div class="w-full lg:w-2/12">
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

        <div class="w-full lg:w-4/12 flex items-center gap-2">
          <UButton
            type="submit"
            :loading="isSending"
            :disabled="summaryPending || isSendingWhatsApp"
            class="bg-[#B8431A] hover:bg-[#9E3714] flex-1 flex justify-center items-center gap-x-2 text-xs rounded-3xl text-white cursor-pointer"
            icon="i-lucide-plus"
          >
            Send email
          </UButton>

          <UButton
            type="button"
            variant="outline"
            color="neutral"
            :loading="isSendingWhatsApp"
            :disabled="summaryPending || isSending"
            class="flex-1 flex justify-center items-center gap-x-1.5 text-xs rounded-3xl border-[#C8B98F] text-[#1F1A14] hover:bg-[#F5EEDF] cursor-pointer"
            icon="i-lucide-message-circle"
            @click="handleSendWhatsAppInvite"
          >
            WhatsApp invite
          </UButton>
        </div>
      </div>

      <p v-if="feedbackMessage" role="status" class="text-xs mt-2 text-[#5A2308] font-medium">
        {{ feedbackMessage }}
        <a
          v-if="shareLinkHref"
          :href="shareLinkHref"
          target="_blank"
          rel="noopener noreferrer"
          class="underline ml-1 text-[#B8431A] hover:text-[#9E3714]"
        >
          {{ shareLinkLabel }}
        </a>
        <button v-if="shareLinkHref" type="button" class="ml-2 underline" @click="copyShareLink">{{ copied ? 'Copied' : 'Copy link' }}</button>
        <button
          v-if="whatsappLinkHref"
          type="button"
          class="underline ml-2 text-[#B8431A] hover:text-[#9E3714] cursor-pointer"
          @click="openWhatsApp(whatsappLinkHref)"
        >
          Open WhatsApp
        </button>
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

      <p v-if="membersError" class="px-4 pb-3 text-sm text-red-700" role="alert">{{ membersError }}</p>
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
                {{ row.original.person.email || "Via WhatsApp invite" }}
              </small>
            </div>
          </div>
        </template>

        <!-- ROLE column -->
       <template #role-cell="{ row }">
  <p class="text-[#1F1A14] capitalize">
    {{ roleItems.find((role: { value: string; label: string }) => role.value === row.original.role)?.label ?? row.original.role }}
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
              v-if="canResend(row.original) && row.original.hasWhatsApp"
              icon="i-lucide-message-circle"
              size="xs"
              color="neutral"
              variant="outline"
              title="Share invite via WhatsApp"
              aria-label="Share invite via WhatsApp"
              :disabled="!!resendId"
              @click="handleResend(row.original, 'whatsapp')"
              :ui="{ base: 'p-2' }"
            />

            <UButton
              v-if="canResend(row.original) && row.original.person.email"
              icon="i-lucide-send"
              size="xs"
              color="neutral"
              variant="outline"
              title="Resend email"
              :aria-label="row.original.status === 'approved_pending_registration' ? 'Resend registration email' : 'Resend email invite'"
              :loading="resendId === row.original.id"
              :disabled="!!resendId && resendId !== row.original.id"
              @click="handleResend(row.original, 'email')"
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
import { useLookupOptions } from '~/composables/usePortalLookups'
import { computed, ref, watch } from "vue";
import { Bird } from "lucide-vue-next";
import TopHeaderButtons from "~/components/Dashboard/TopHeaderButtons.vue";
import BreadCrumb from "~/components/Dashboard/BreadCrumb.vue";
import { useRuntimeConfig } from "#app";
import { treeApiFactory } from "~/features/dashboard/tree/api";

type RoleValue = "editor" | "contributor" | "storyteller";
type Status =
  | "active"
  | "pending"
  | "awaiting_approval"
  | "approved_pending_registration"
  | "inactive";

interface ApiMember {
  id: string;
  name: string;
  email?: string | null;
  hasWhatsApp?: boolean;
  role: string;
  status: string;
  isOwner: boolean;
  invitedAt: string;
  joinedAt?: string | null;
  inviteExpiresAt?: string | null;
}

interface MemberRow {
  id: string;
  hasWhatsApp: boolean;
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

interface InviteActionResponse {
  id?: string;
  message?: string;
  whatsappUrl?: string | null;
  devAcceptUrl?: string | null;
  registerUrl?: string | null;
  acceptUrl?: string | null;
  emailSent?: boolean;
  status?: string;
}


const config = useRuntimeConfig();
const apiBase = (config.public?.apiBase as string | undefined)?.replace(/\/$/, "") ?? "";

const { data: summary, isPending: summaryPending } = treeApiFactory.queries.useDashboardSummary();
const treeId = computed(() => summary.value?.tree?.id);
const memberQuery = computed(() => ({ treeId: treeId.value }));
const inviteName = ref("");
const inviteEmail = ref("");
const selectedRole = ref<RoleValue>("storyteller");
const isSending = ref(false);
const isSendingWhatsApp = ref(false);
const isLoadingMembers = ref(false);
const feedbackMessage = ref("");
const shareUrl = ref("");
const shareLinkLabel = ref("");
const copied = ref(false);
const membersError = ref("");
const resendId = ref<string | null>(null);
const whatsappUrl = ref("");
const approvingId = ref<string | null>(null);

const shareLinkHref = computed(() => {
  const url = shareUrl.value.trim();
  if (/^https?:\/\//i.test(url)) return url;
  return /^\/(?:invite\/[A-Za-z0-9_-]+$|auth\/signup\?)/.test(url) ? url : "";
});

const whatsappLinkHref = computed(() => {
  const url = whatsappUrl.value.trim();
  return /^https:\/\/wa\.me\//i.test(url) ? url : "";
});

const roleItems = useLookupOptions<RoleValue>('invitation-roles', [
  { label: 'Editor', value: 'editor' }, { label: 'Contributor', value: 'contributor' },
  { label: 'Storyteller', value: 'storyteller' },
]);
watch(roleItems, choices => {
  if (
  !choices.some((role: { value: string; label: string }) =>
    role.value === selectedRole.value
  ) && choices[0]
) {
  selectedRole.value = choices[0].value;
}
}, { immediate: true });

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


const statusColor: Record<
  Status,
  "success" | "warning" | "info" | "error"
> = {
  active: "success",
  pending: "warning",
  awaiting_approval: "info",
  approved_pending_registration: "success",
  inactive: "error",
};

const tableData = ref<MemberRow[]>([]);

function openWhatsApp(url?: string | null): void {
  const target = (url ?? "").trim();
  if (!/^https:\/\/wa\.me\//i.test(target)) return;
  window.open(target, "_blank", "noopener,noreferrer");
}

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
  const cleanEmail = (member.email ?? "").trim();
  return {
    id: member.id,
    hasWhatsApp: !!member.hasWhatsApp,
    isOwner: member.isOwner,
    person: {
      name: member.name || cleanEmail || "Family Member",
      avatar: `https://i.pravatar.cc/40?u=${encodeURIComponent(cleanEmail || member.name || String(index))}`,
      email: cleanEmail,
    },
    role: member.role,
    totem: member.isOwner ? "Founder" : "—",
    status: member.status,
    activity: formatActivity(member),
  };
}

async function fetchMembers() {
  isLoadingMembers.value = true;
  membersError.value = "";
  try {
    const data = await $fetch<ApiMember[]>(`${apiBase}/api/invites/members`, {
      query: memberQuery.value,
      credentials: "include",
    });
    tableData.value = (data ?? []).map(mapMemberToRow);
  } catch (err: any) {
    tableData.value = [];
    membersError.value = err?.data?.message ?? "Could not load family members.";
  } finally {
    isLoadingMembers.value = false;
  }
}

function clearFeedback() {
  feedbackMessage.value = "";
  shareUrl.value = "";
  whatsappUrl.value = "";
  copied.value = false;
}

function showDelivery(response: InviteActionResponse) {
  feedbackMessage.value = response.message ?? "";
  shareUrl.value = response.registerUrl ?? response.acceptUrl ?? response.devAcceptUrl ?? "";
  shareLinkLabel.value = response.registerUrl ? "Open registration link" : "Open invitation link";
  whatsappUrl.value = response.whatsappUrl ?? "";
}

async function copyShareLink() {
  try {
    await navigator.clipboard.writeText(new URL(shareLinkHref.value, window.location.origin).href);
    copied.value = true;
  } catch {
    feedbackMessage.value = "Open the link to copy it from the address bar.";
  }
}

function canResend(row: MemberRow) {
  return row.status === "pending" || row.status === "approved_pending_registration";
}

async function handleApproveMember(row: MemberRow) {
  approvingId.value = row.id;
  clearFeedback();

  try {
    const result = await $fetch<InviteActionResponse>(`${apiBase}/api/invites/members/${row.id}/approve`, {
      method: "POST",
      query: memberQuery.value,
      credentials: "include",
    });
    showDelivery(result);
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value = err?.data?.message ?? "Failed to approve member.";
  } finally {
    approvingId.value = null;
  }
}

async function createInviteRequest(channel: "email" | "whatsapp") {
  const cleanEmail = inviteEmail.value.trim().toLowerCase();
  const cleanName = inviteName.value.trim();
  const cleanPhone = invitePhoneNumber.value.trim();

  if (!cleanEmail) {
    feedbackMessage.value =
      "Enter the recipient's email address. It is needed when they register.";
    return;
  }

  if (channel === "whatsapp" && !cleanPhone) {
    feedbackMessage.value =
      "Enter the recipient's WhatsApp number.";
    return;
  }

  const res = await $fetch<InviteActionResponse>(
    `${apiBase}/api/invites`,
    {
      method: "POST",
      query: memberQuery.value,
      credentials: "include",
      body: {
        name: cleanName || undefined,
        email: cleanEmail,
        phoneNumber: channel === "whatsapp" ? cleanPhone : undefined,
        channel,
        role: selectedRole.value,
      },
    }
  );

  inviteName.value = "";
  inviteEmail.value = "";
  invitePhoneNumber.value = "";

  showDelivery(res);

  if (channel === "whatsapp" && res?.whatsappUrl) {
    openWhatsApp(res.whatsappUrl);
  }

  await fetchMembers();
}


async function handleSendInvite() {
  isSending.value = true;
  clearFeedback();
  try {
    await createInviteRequest("email");
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Failed to send invite.";
  } finally {
    isSending.value = false;
  }
}

async function handleSendWhatsAppInvite() {
  isSendingWhatsApp.value = true;
  clearFeedback();
  try {
    await createInviteRequest("whatsapp");
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Failed to create WhatsApp invite.";
  } finally {
    isSendingWhatsApp.value = false;
  }
}

async function handleResend(row: MemberRow, channel: "email" | "whatsapp") {
  if (resendId.value) return;
  resendId.value = row.id;
  clearFeedback();
  try {
    const result = await $fetch<InviteActionResponse>(`${apiBase}/api/invites/members/${row.id}/resend`, {
      method: "POST",
      query: { ...memberQuery.value, channel },
      credentials: "include",
    });
    showDelivery(result);
    if (channel === "whatsapp") openWhatsApp(result.whatsappUrl);
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value = err?.data?.message ?? "Could not resend the invitation.";
  } finally {
    resendId.value = null;
  }
}

async function handleEdit(row: MemberRow) {
  const options = roleItems.value;
  const index = options.findIndex(
  (role: { value: string; label: string }) => role.value === row.role
);
  const nextRole = options[(index + 1) % options.length]?.value;
  if (!nextRole || nextRole === row.role) return;

  clearFeedback();
  try {
    await $fetch(`${apiBase}/api/invites/members/${row.id}`, {
      method: "PUT",
      query: memberQuery.value,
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
  clearFeedback();
  try {
    await $fetch(`${apiBase}/api/invites/members/${row.id}`, {
      method: "DELETE",
      query: memberQuery.value,
      credentials: "include",
    });
    feedbackMessage.value = `Removed ${row.person.name}.`;
    await fetchMembers();
  } catch (err: any) {
    feedbackMessage.value =
      err?.data?.message ?? "Could not remove member.";
  }
}
const invitePhoneNumber = ref("");
watch([summaryPending, treeId], ([pending]) => {
  if (!pending) void fetchMembers();
}, { immediate: true });
</script>