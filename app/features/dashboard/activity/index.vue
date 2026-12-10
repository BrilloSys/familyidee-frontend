<template>
  <div class="activity-page">
    <header class="activity-header">
      <div>
        <BreadCrumb />
        <h1>Activity</h1>
        <p>Changes and notes from your family tree, newest first.</p>
      </div>
      <div v-if="treeId" class="activity-actions">
        <TopHeaderButtons :tree-id="treeId" :tree-name="summary?.tree?.name" hide-add />
        <UButton v-if="canAdd" icon="i-lucide-plus" class="activity-button" @click="openNote">Add activity</UButton>
      </div>
    </header>

    <section class="activity-panel" aria-label="Family activity">
      <p v-if="summaryPending || (treeId && feedPending)" class="activity-status" role="status">Loading activity…</p>
      <div v-else-if="feedError || (summaryError && summaryError.status !== 404)" class="activity-status space-y-3" role="alert">
        <p>We couldn’t load this family’s activity.</p>
        <UButton variant="outline" color="neutral" @click="retry">Try again</UButton>
      </div>
      <p v-else-if="!treeId" class="activity-status">Set up a family tree to see its activity.</p>
      <p v-else-if="!entries.length" class="activity-status">No activity recorded yet for this tree.</p>
      <ol v-else class="activity-list">
        <li v-for="entry in entries" :key="entry.id">
          <UAvatar :src="entry.avatarUrl || undefined" :alt="entry.actorName" size="md" />
          <div>
            <p class="activity-message">{{ entry.message }}</p>
            <p class="activity-byline">{{ entry.actorName }} · <time :datetime="entry.createdAt">{{ formatTimestamp(entry.createdAt) }}</time></p>
          </div>
        </li>
      </ol>
      <div v-if="hasNextPage" class="activity-status">
        <UButton variant="outline" color="neutral" :loading="isFetchingNextPage" @click="fetchNextPage()">Load earlier activity</UButton>
      </div>
    </section>

    <AppDialog v-model:open="noteOpen" size="small" title="Add an activity note" :busy="saving">
      <template #body>
        <form :id="formId" class="space-y-4" @submit.prevent="submit">
          <UFormField label="Activity type">
            <USelect v-model="type" :items="types" value-key="value" class="w-full" />
          </UFormField>
          <UFormField label="Message" required>
            <UTextarea v-model="message" required :maxlength="1000" :rows="3"
              placeholder="What happened?" class="w-full" />
          </UFormField>
          <p v-if="formError" role="alert" class="text-sm text-red-700">{{ formError }}</p>
        </form>
      </template>
      <template #footer>
        <UButton type="button" variant="ghost" color="neutral" :disabled="saving" @click="noteOpen = false">Cancel</UButton>
        <UButton type="submit" :form="formId" class="dialog-primary" :loading="saving" :disabled="!message.trim()">Save activity</UButton>
      </template>
    </AppDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import BreadCrumb from '~/components/Dashboard/BreadCrumb.vue'
import TopHeaderButtons from '~/components/Dashboard/TopHeaderButtons.vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'
import { useActivityFeed, useAddActivity } from './api'

const { data: summary, isPending: summaryPending, error: summaryFailure, refetch: reloadSummary } =
  treeApiFactory.queries.useDashboardSummary()
const summaryError = computed(() => summaryFailure.value as { status?: number } | null)
const treeId = computed(() => summary.value?.tree?.id)
const canAdd = computed(() => summary.value?.tree?.role === 'owner' || summary.value?.tree?.role === 'superadmin')
const { data, isPending: feedPending, error: feedError, isFetchingNextPage, hasNextPage, fetchNextPage, refetch } =
  useActivityFeed(treeId)
const entries = computed(() => [...new Map(data.value?.pages.flat().map(item => [item.id, item])).values()])

const { mutateAsync: addActivity, isPending: saving } = useAddActivity()
const noteOpen = ref(false)
const formId = useId()
const type = ref('note')
const message = ref('')
const formError = ref('')
const types = [{ label: 'Note', value: 'note' }, { label: 'Member update', value: 'member' }, { label: 'Memory', value: 'memory' }]

function openNote() {
  type.value = 'note'
  message.value = ''
  formError.value = ''
  noteOpen.value = true
}

function retry() {
  if (treeId.value) void refetch()
  else void reloadSummary()
}

async function submit() {
  if (!treeId.value || !canAdd.value || !message.value.trim() || saving.value) return
  formError.value = ''
  try {
    await addActivity({ treeId: treeId.value, type: type.value, message: message.value.trim() })
    noteOpen.value = false
  } catch (error) {
    formError.value = (error as { data?: { message?: string } }).data?.message || 'We couldn’t save this activity. Please try again.'
  }
}

const timestampFormat = new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium', timeStyle: 'short' })
function formatTimestamp(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : timestampFormat.format(date)
}
</script>

<style scoped>
.activity-page { display: grid; gap: 1.25rem; color: var(--portal-ink); }
.activity-header,.activity-actions { display: flex; gap: .75rem; justify-content: space-between; align-items: center; flex-wrap: wrap; }
.activity-header h1 { font-size: clamp(1.8rem,3.5vw,2.55rem); font-weight: 735; line-height: 1.15; }
.activity-header p { margin-top: .35rem; color: var(--portal-muted); font-size: .9rem; }
.activity-actions { justify-content: flex-end; }
.activity-button { border-radius: 999px; padding-inline: 1rem; background: var(--portal-accent); color: white; }
.activity-button:hover { background: #862a0d; }
.activity-panel { width: min(100%, 58rem); border: 1px solid var(--portal-border); border-radius: 1rem; background: var(--portal-sidebar); }
.activity-status,.activity-list > li { padding: 1rem clamp(1rem,3vw,1.4rem); }
.activity-status,.activity-byline { color: var(--portal-muted); font-size: .85rem; }
.activity-list > li { display: flex; align-items: flex-start; gap: .8rem; }
.activity-list > li + li { border-top: 1px solid var(--portal-border); }
.activity-message { overflow-wrap: anywhere; font-size: .93rem; font-weight: 620; }
.activity-byline { margin-top: .15rem; font-size: .77rem; }
</style>
