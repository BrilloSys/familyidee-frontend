<template>
  <div class="min-h-screen flex items-center justify-center p-6 bg-[#FFFCF6]">
    <div
      class="public-page-enter max-w-md w-full rounded-xl border border-[#E2D7BD] bg-white p-6 space-y-5 shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)]"
    >
      <div>
        <AppLogo class="mb-3" />
        <p class="text-xs font-semibold uppercase tracking-wider text-[#B8431A]">
          Family invitation
        </p>
        <h1 class="mt-1 text-xl font-bold text-[#1F1A14]">
          {{ invite ? `Join ${invite.treeName}` : "Review your invite" }}
        </h1>
      </div>

      <!-- Loading -->
      <div v-if="isLoading" class="py-6 text-sm text-[#6B5D43]">
        Loading your invitation...
      </div>

      <!-- Invalid / Expired -->
      <div
        v-else-if="loadError"
        class="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700 space-y-3"
      >
        <p>{{ loadError }}</p>
        <UButton to="/" size="sm" color="neutral" variant="outline" class="rounded-3xl">
          Go to home
        </UButton>
      </div>

      <!-- Accepted & Waiting for Admin Approval -->
      <div
        v-else-if="acceptedMessage"
        class="rounded-lg bg-[#F5EEDF] border border-[#E2D7BD] p-5 space-y-3 text-sm text-[#1F1A14]"
      >
        <div class="flex items-center gap-2 text-[#5A2308] font-bold text-base">
          <span>Invitation Accepted</span>
        </div>
        <p>{{ acceptedMessage }}</p>
        <p class="text-xs text-[#6B5D43]">
          You can close this window now. Once the family admin approves your request, you will be part of the tree.
        </p>
      </div>

      <!-- Pending Invite Ready to Accept -->
      <template v-else-if="invite">
        <div class="rounded-lg bg-[#F5EEDF] p-4 space-y-2 text-sm text-[#1F1A14]">
          <p>
            <strong>{{ invite.invitedByName }}</strong> invited you to join
            <strong>{{ invite.treeName }}</strong> as a
            <strong class="capitalize">{{ invite.role }}</strong>.
          </p>
          <p v-if="invite.message" class="italic text-[#6B5D43]">
            “{{ invite.message }}”
          </p>
          <p class="text-xs text-[#6B5D43]">
            Invited email: <span class="font-medium">{{ invite.invitedEmail }}</span>
          </p>
        </div>

        <div>
          <label class="text-xs font-semibold text-[#1F1A14]">
            Your name in the family tree
          </label>
          <UInput
            v-model="memberName"
            placeholder="Enter your full name"
            class="w-full mt-1"
            :ui="{ base: 'bg-[#FBF6EE] border-[#C8B98F]' }"
          />
        </div>

        <p v-if="actionError" class="text-xs text-red-600 font-medium">
          {{ actionError }}
        </p>

        <div class="flex items-center gap-3 pt-1">
          <UButton
            :loading="isAccepting"
            class="flex-1 justify-center rounded-3xl bg-[#B8431A] hover:bg-[#9E3714] text-white cursor-pointer"
            @click="handleAccept"
          >
            Accept Invitation
          </UButton>

          <UButton
            color="neutral"
            variant="outline"
            class="rounded-3xl"
            @click="router.push('/')"
          >
            Decline
          </UButton>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRoute, useRouter, useRuntimeConfig } from "#app";

interface InvitePreview {
  treeId: string;
  treeName: string;
  invitedByName: string;
  invitedEmail: string;
  invitedName: string;
  role: string;
  message?: string | null;
}

const route = useRoute();
const router = useRouter();
const config = useRuntimeConfig();
const apiBase = (config.public?.apiBase as string | undefined)?.replace(/\/$/, "") ?? "";

const token = computed(() => String(route.params.token ?? ""));

const isLoading = ref(true);
const isAccepting = ref(false);
const loadError = ref("");
const actionError = ref("");
const acceptedMessage = ref("");
const invite = ref<InvitePreview | null>(null);
const memberName = ref("");

onMounted(async () => {
  try {
    const data = await $fetch<InvitePreview>(
      `${apiBase}/api/invites/${encodeURIComponent(token.value)}`,
      { credentials: "include" }
    );
    invite.value = data;
    memberName.value = data.invitedName || "";
  } catch (err: any) {
    loadError.value =
      err?.data?.message ?? "This invitation link is invalid or has expired.";
  } finally {
    isLoading.value = false;
  }
});

async function handleAccept() {
  isAccepting.value = true;
  actionError.value = "";
  try {
    const res = await $fetch<{ message?: string }>(
      `${apiBase}/api/invites/${encodeURIComponent(token.value)}/accept`,
      {
        method: "POST",
        credentials: "include",
        body: {
          name: memberName.value.trim() || null,
        },
      }
    );
    acceptedMessage.value =
      res?.message ?? "Invitation accepted! Waiting for family admin approval.";
  } catch (err: any) {
    actionError.value =
      err?.data?.message ?? "Could not accept invitation.";
  } finally {
    isAccepting.value = false;
  }
}
</script>
