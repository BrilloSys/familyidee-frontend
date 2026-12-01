<script setup lang="ts">
import { reactive } from 'vue'

export interface ChangeRequestItem {
  id: string
  targetType: 'PersonRecord' | 'TreeSubmission' | 'DigitalTreeChange'
  targetId?: string | null
  treeId?: string | null
  requestedByUserId: string
  createdAt: string
  proposedChanges: Record<string, unknown>
}

const props = defineProps<{
  requests: ChangeRequestItem[]
  loading?: boolean
}>()

const emit = defineEmits<{
  decision: [payload: { id: string; approved: boolean; reviewNote?: string }]
}>()

const notes = reactive<Record<string, string>>({})

function formatLabel(type: ChangeRequestItem['targetType']) {
  switch (type) {
    case 'PersonRecord':
      return 'Record Edit Request'
    case 'TreeSubmission':
      return 'Tree Submission Verification'
    case 'DigitalTreeChange':
      return 'Digital-Tree Change'
  }
}
</script>

<template>
  <div class="space-y-4">
    <div v-if="loading" class="text-sm text-[#9B8B6A]">
      Loading pending approvals...
    </div>

    <div
      v-else-if="!props.requests.length"
      class="p-4 rounded border border-[#E2D7BD] bg-[#FBF6EE]/60 text-sm text-[#9B8B6A]"
    >
      No pending requests to review.
    </div>

    <UCard
      v-for="req in props.requests"
      :key="req.id"
      class="border border-[#E2D7BD] bg-[#FBF6EE]"
    >
      <template #header>
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold">{{ formatLabel(req.targetType) }}</span>
          <UBadge color="warning" variant="subtle">Pending</UBadge>
        </div>
        <p class="text-xs text-[#9B8B6A] mt-1">
          Requested by {{ req.requestedByUserId }} · {{ new Date(req.createdAt).toLocaleString() }}
        </p>
      </template>

      <div class="space-y-1 text-sm">
        <div
          v-for="(val, key) in req.proposedChanges"
          :key="String(key)"
          class="flex justify-between gap-4 py-1 border-b border-[#E2D7BD]/60 last:border-none"
        >
          <span class="font-medium text-[#9B8B6A]">{{ key }}</span>
          <span class="text-right break-all">{{ String(val ?? '—') }}</span>
        </div>
      </div>

      <template #footer>
        <div class="space-y-3">
          <UInput
            v-model="notes[req.id]"
            size="sm"
            placeholder="Optional review note (e.g. reason for rejection)..."
          />
          <div class="flex justify-end gap-2">
            <UButton
              color="error"
              variant="soft"
              icon="i-lucide-x"
              @click="emit('decision', { id: req.id, approved: false, reviewNote: notes[req.id] })"
            >
              Reject
            </UButton>
            <UButton
              color="success"
              icon="i-lucide-check"
              @click="emit('decision', { id: req.id, approved: true, reviewNote: notes[req.id] })"
            >
              Approve
            </UButton>
          </div>
        </div>
      </template>
    </UCard>
  </div>
</template>