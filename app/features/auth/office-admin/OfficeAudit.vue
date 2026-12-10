<template>
  <section class="space-y-4">
    <h2 class="text-xl font-bold">Office audit logs</h2>
    <p v-if="pending" role="status" class="text-sm text-[var(--portal-muted)]">Loading activity…</p>
    <p v-else-if="error" role="alert" class="text-sm text-red-700">{{ error }}</p>
    <p v-else-if="!result.items.length" class="rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-6 text-sm">No office changes recorded yet.</p>
    <ol v-else class="space-y-3">
      <li v-for="entry in result.items" :key="entry.id" class="flex items-start gap-3 rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4">
        <UAvatar :alt="entry.actorName" />
        <div class="min-w-0 wrap-anywhere">
          <p class="font-semibold">{{ entry.action }} · {{ entry.target }}</p>
          <p class="mt-1 text-sm text-[var(--portal-muted)]">{{ entry.actorName }} · {{ formatDate(entry.createdAt) }}</p>
        </div>
      </li>
    </ol>
    <UPagination v-if="result.total > take" v-model:page="page" :total="result.total" :items-per-page="take" />
  </section>
</template>

<script setup lang="ts">
import { useOfficeList } from './manage'
interface AuditEntry { id: number; actorName: string; action: string; target: string; createdAt: string }
const { result, page, take, pending, error } = useOfficeList<AuditEntry>(() => '/api/office-admin/audit')
const format = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
function formatDate(value: string) {
  const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : value + 'Z')
  return Number.isNaN(date.getTime()) ? '' : format.format(date)
}
</script>
