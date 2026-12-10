<template>
  <div class="min-h-screen bg-[var(--portal-panel)] p-6 text-[var(--portal-ink)] md:p-8">
    <div class="mx-auto max-w-6xl space-y-6">
      <header class="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--portal-border)] pb-5">
        <div>
          <h1 class="text-2xl font-bold md:text-3xl">Activity</h1>
          <p class="mt-0.5 text-sm text-[var(--portal-muted)]">Changes to your family tree, newest first.</p>
        </div>
        <UButton v-if="treeId" to="/tree" color="neutral" variant="outline"
          class="border-[var(--portal-border)] text-[var(--portal-ink)] hover:bg-[var(--portal-active)]">
          Back to Tree
        </UButton>
      </header>

      <section aria-label="Family activity">
        <p v-if="summaryPending || (treeId && feedPending)" class="py-12 text-center text-sm text-[var(--portal-muted)]" role="status">
          Loading activity…
        </p>
        <div v-else-if="(feedError && !entries.length) || (summaryError && summaryError.status !== 404)"
          class="space-y-3 rounded-lg border border-[var(--portal-border)] bg-[var(--portal-hover)] p-6 text-center" role="alert">
          <p class="text-sm text-red-700">We couldn’t load this family’s activity.</p>
          <UButton variant="outline" color="neutral" @click="retry">Try again</UButton>
        </div>
        <div v-else-if="!entries.length"
          class="space-y-2 rounded-lg border border-[var(--portal-border)] bg-[var(--portal-hover)] p-10 text-center">
          <p class="font-semibold">{{ treeId ? 'No activity recorded yet' : 'No family tree yet' }}</p>
          <p class="text-sm text-[var(--portal-muted)]">
            {{ treeId ? 'Changes to this tree will appear here automatically.' : 'Set up a family tree to view its activity.' }}
          </p>
        </div>
        <ol v-else class="ml-1.5 space-y-4 border-l-2 border-[var(--portal-border)] pl-4 sm:pl-6">
          <li v-for="entry in entries" :key="entry.id"
            class="relative flex items-start gap-3 rounded-lg border border-[var(--portal-border)] bg-[var(--portal-hover)] p-4 sm:p-5">
            <span class="absolute -left-[23px] top-7 size-3 rounded-full bg-[var(--portal-accent)] ring-4 ring-[var(--portal-panel)] sm:-left-[31px]" aria-hidden="true" />
            <UAvatar :src="entry.avatarUrl || undefined" :alt="entry.actorName" size="md" />
            <div class="min-w-0">
              <p class="wrap-anywhere text-sm font-semibold">{{ entry.message }}</p>
              <p class="mt-1 wrap-anywhere text-xs text-[var(--portal-muted)]">
                {{ entry.actorName }} · <time :datetime="entry.createdAt">{{ formatTimestamp(entry.createdAt) }}</time>
              </p>
            </div>
          </li>
        </ol>
        <div v-if="hasNextPage" class="mt-5 space-y-2 text-center">
          <p v-if="isFetchNextPageError" class="text-sm text-red-700" role="alert">Couldn’t load earlier activity.</p>
          <UButton variant="outline" color="neutral" :loading="isFetchingNextPage" @click="fetchNextPage()">Load earlier activity</UButton>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'
import { useActivityFeed } from './api'

const { data: summary, isPending: summaryPending, error: summaryFailure, refetch: reloadSummary } =
  treeApiFactory.queries.useDashboardSummary()
const summaryError = computed(() => summaryFailure.value as { status?: number } | null)
const treeId = computed(() => summary.value?.tree?.id)
const {
  data, isPending: feedPending, error: feedError, isFetchingNextPage, isFetchNextPageError,
  hasNextPage, fetchNextPage, refetch,
} = useActivityFeed(treeId)
const entries = computed(() => [...new Map(data.value?.pages.flat().map(item => [item.id, item])).values()])

function retry() {
  if (treeId.value) void refetch()
  else void reloadSummary()
}

const timestampFormat = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
function formatTimestamp(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : timestampFormat.format(date)
}
</script>
