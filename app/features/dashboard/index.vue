<template>
  <div class="family-home">
    <p v-if="summaryPending" role="status">Loading your family tree…</p>
    <section v-else-if="!summary?.tree" class="home-card">
      <h1>Welcome to Family iDee</h1>
      <UButton to="/onboarding" class="accent-button">Set up your tree</UButton>
    </section>
    <template v-else>
      <header class="home-heading">
        <div>
          <h1>Hi, {{ summary.user.firstName }}</h1>
          <p>Here’s what’s new across your family.</p>
        </div>
        <div class="home-actions">
          <UButton variant="ghost" color="neutral" icon="i-lucide-circle-help" @click="guideOpen = true">Quick tour</UButton>
          <TopHeaderButtons :tree-id="summary.tree.id" :tree-name="summary.tree.name" hide-add />
          <UButton v-if="canAdd" icon="i-lucide-plus" class="accent-button" @click="openAdd()">Add a person</UButton>
        </div>
      </header>
      <div class="home-metrics" aria-label="Family archive counts">
        <div v-for="item in metrics" :key="item.label" class="home-card metric">
          <strong>{{ item.value }}</strong><span>{{ item.label }}</span>
        </div>
      </div>

      <NuxtLink :to="treeLink" class="home-card tree-preview">
        <div class="preview-people" aria-hidden="true">
          <UAvatar v-for="person in previewPeople" :key="person.id" :src="avatarFor(person)" :alt="person.name" size="lg" />
        </div>
        <div class="card-heading">
          <div><h2>{{ summary.tree.name }}</h2><p>{{ summary.tree.memberCount }} people · {{ summary.tree.generationsCount }} generations</p></div>
          <span class="open-tree">Open tree <IconArrowUpRight :size="16" aria-hidden="true" /></span>
        </div>
      </NuxtLink>

      <section v-if="nextBranch" class="home-card branch-card" aria-label="Continue your branch">
        <div class="branch-meter" :style="{ '--branch-progress': nextBranch.progress + '%' }"
          role="img" :aria-label="'First branch progress, ' + nextBranch.progress + ' percent'">
          <span aria-hidden="true">{{ nextBranch.progress }}%</span>
        </div>
        <div>
          <h2>{{ nextBranch.title }}</h2>
        </div>
        <UButton class="accent-button" @click="openAdd(nextBranch.relationship, nextBranch.target)">Continue branch</UButton>
      </section>

      <section class="family-list">
        <div class="card-heading"><h2>Family</h2><NuxtLink to="/people" class="text-link">See all</NuxtLink></div>
        <p v-if="!previewPeople.length">Family profiles will appear here as you add them.</p>
        <div v-else class="people-row">
          <button v-for="person in previewPeople" :key="person.id" type="button" class="person-summary"
            @click="openPerson(person.id)">
            <UAvatar :src="avatarFor(person)" :alt="person.name" size="lg" />
            <span>{{ person.name }}</span>
          </button>
        </div>
      </section>

      <div class="home-secondary">
        <section class="home-card">
          <h2>Coming up</h2>
          <p v-if="!upcoming?.length">No birthdays or anniversaries in the next 60 days.</p>
          <ul v-else class="activity-items">
            <li v-for="event in upcoming" :key="event.id">
              <button type="button" class="text-link" @click="openPerson(event.memberId)">{{ event.title }}</button>
              <span>{{ event.type }} · {{ formatDate(event.eventDate) }}</span>
            </li>
          </ul>
        </section>
        <section class="home-card">
          <div class="card-heading"><h2>Activity</h2><NuxtLink to="/activity" class="text-link">View all</NuxtLink></div>
          <p v-if="!activity?.length">No activity recorded yet for this tree.</p>
          <ul v-else class="activity-items">
            <li v-for="entry in activity" :key="entry.id"><span>{{ entry.message }}</span><time>{{ formatDate(entry.createdAt) }}</time></li>
          </ul>
        </section>
      </div>
      <FamilyGuide v-model:open="guideOpen" :can-add-parent="canAddParent" @dismiss="markGuideSeen" @action="openAdd('Parent')" />
      <nav aria-label="Family navigation" class="home-tabs">
        <NuxtLink to="/dashboard" aria-current="page"><House :size="19" /> Home</NuxtLink>
        <NuxtLink :to="treeLink"><Network :size="19" /> Tree</NuxtLink>
        <button type="button" class="add-tab" aria-label="Add a person" :disabled="!canAdd" @click="openAdd()"><Plus :size="22" /></button>
        <NuxtLink to="/memories"><Images :size="19" /> Memories</NuxtLink>
        <NuxtLink to="/people"><UsersRound :size="19" /> People</NuxtLink>
      </nav>
      <AddPersonDialog v-model:open="addOpen" :relative-to="addTarget" :initial-relationship="initialRelationship"
        @saved="refreshHomeUpdates" />
      <PersonDetailsDialog v-model:open="personOpen" :person-id="personId" :tree-id="summary.tree.id"
        :can-edit="!!graph?.permissions?.canEditOfficialRecords" :can-submit-changes="!!graph?.permissions?.canSubmitChanges"
        :can-add-memory="graph?.role === 'owner'" show-edit-actions @add-relative="addFromProfile" />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ArrowUpRight as IconArrowUpRight, House, Images, Network, Plus, UsersRound } from 'lucide-vue-next'
import TopHeaderButtons from '~/components/Dashboard/TopHeaderButtons.vue'
import PersonDetailsDialog from '~/components/Dialogs/PersonDetailsDialog.vue'
import AddPersonDialog from '~/components/Dialogs/AddPersonDialog.vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'
import type { RelativeTarget, RelativeType, TreenNodeType } from '~/features/dashboard/tree/api/types'
import { totemImage } from '~/utils/totemCatalog'

const route = useRoute()
const { data: summary, isPending: summaryPending } = treeApiFactory.queries.useDashboardSummary()
const { data: graph } = treeApiFactory.queries.useTree()
const treeId = computed(() => summary.value?.tree?.id)
const guideOpen = ref(false)
const addOpen = ref(false)
const personOpen = ref(false)
const personId = ref<string | null>(null)
const initialRelationship = ref<RelativeType>()
const addTarget = ref<RelativeTarget>()
const treeLink = { path: '/tree', query: { mode: 'tree' } }
const metrics = computed(() => [
  { label: 'People', value: summary.value?.tree?.memberCount ?? 0 },
  { label: 'Generations', value: summary.value?.tree?.generationsCount ?? 0 },
  { label: 'Memories', value: summary.value?.stats.memoriesCount ?? 0 },
])
const viewerNode = computed(() => graph.value?.nodes.find(node => node.id === graph.value?.viewerId)
  ?? (graph.value?.role === 'owner' ? graph.value.nodes.find(node => node.data.isSelf) : undefined))
function relativeTarget(node?: TreenNodeType): RelativeTarget | undefined {
  if (!node) return
  return {
    id: node.id, name: fullName(node.data), gender: node.data.gender,
    totemKey: node.data.totemKey, profileImageUrl: node.data.profileImageUrl,
    motherId: node.data.motherId, fatherId: node.data.fatherId,
  }
}

const viewer = computed(() => relativeTarget(viewerNode.value))
const parentCount = computed(() => viewerNode.value?.data.parentIds?.length ?? 0)
const canAdd = computed(() => !!viewer.value && !!graph.value?.permissions?.canEditOfficialRecords)
const canAddParent = computed(() => canAdd.value && parentCount.value < 2)
const nextBranch = computed(() => {
  if (!canAddParent.value || !viewer.value) return undefined
  const parent = graph.value?.nodes.find(person => person.id === viewerNode.value?.data.parentIds?.[0])
  if (parent && !parent.data.spouseId) return {
    target: relativeTarget(parent),
    relationship: 'Partner' as const,
    progress: 50,
    title: 'Add that parent’s partner',
  }

  return {
    target: viewer.value,
    relationship: 'Parent' as const,
    progress: parentCount.value ? 50 : 25,
    title: parentCount.value ? 'Add your other parent' : 'Add your first parent',
  }
})
const previewPeople = computed(() => (graph.value?.nodes ?? []).slice(0, 8).map(node => ({
  id: node.id, name: fullName(node.data), totemKey: node.data.totemKey, profileImageUrl: node.data.profileImageUrl,
})))

interface UpcomingEvent { id: string; memberId: string; title: string; type: string; eventDate: string }
interface ActivityItem { id: string; message: string; createdAt: string }
const { data: upcoming, refresh: refreshUpcoming } = useAsyncData('dashboard-upcoming-events', () => treeId.value
  ? $fetch<UpcomingEvent[]>('/api/dashboard/upcoming?days=60') : Promise.resolve([]), { watch: [treeId], server: false })
const { data: activity, refresh: refreshActivity } = useAsyncData('dashboard-recent-activity', () => treeId.value
  ? $fetch<ActivityItem[]>('/api/activity', { query: { treeId: treeId.value, take: 3 } }) : Promise.resolve([]), { watch: [treeId], server: false })

function fullName(person: { name: string; surname: string }) {
  return [person.name, person.surname].filter(Boolean).join(' ') || 'Family member'
}

function avatarFor(person: RelativeTarget) {
  return person.profileImageUrl || totemImage(person.totemKey)
}

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('en-ZA', { dateStyle: 'medium' }).format(date)
}

function openPerson(id: string) {
  if (!graph.value?.permissions?.canViewProfiles) return
  personId.value = id
  personOpen.value = true
}

async function openAdd(relationship?: RelativeType, target = viewer.value) {
  if (!canAdd.value || !target) return
  addTarget.value = target
  initialRelationship.value = relationship
  await nextTick()
  addOpen.value = true
}

async function addFromProfile() {
  const person = graph.value?.nodes.find(node => node.id === personId.value)
  if (!person) return
  personOpen.value = false
  await openAdd(undefined, relativeTarget(person))
}

function refreshHomeUpdates() {
  void refreshUpcoming()
  void refreshActivity()
}

const guideKey = computed(() => summary.value?.user.id ? 'familyidee-welcome-' + summary.value.user.id : '')
watch([guideKey, () => route.query.welcome], ([key, welcome]) => {
  if (!key || welcome !== '1' || !import.meta.client) return
  try { guideOpen.value = localStorage.getItem(key) !== 'seen' } catch { guideOpen.value = true }
}, { immediate: true })

async function markGuideSeen() {
  if (guideKey.value) {
    try { localStorage.setItem(guideKey.value, 'seen') } catch { /* storage is optional */ }
  }
  if (route.query.welcome) await navigateTo('/dashboard', { replace: true })
}
</script>

<style scoped>
.family-home { display: grid; gap: 1.1rem; color: var(--portal-ink); }
.home-heading,.card-heading,.home-actions,.branch-card { display: flex; align-items: center; flex-wrap: wrap; justify-content: space-between; gap: .75rem; }
.home-heading h1 { font-size: clamp(2rem, 4vw, 3rem); line-height: 1.08; font-weight: 730; letter-spacing: -.04em; }
.family-home h2 { font-size: 1.08rem; font-weight: 700; }
.family-home p,.metric span,.activity-items time { font-size: .875rem; color: var(--portal-muted); }
.home-actions { justify-content: flex-start; }
.home-metrics,.people-row,.preview-people { display: flex; flex-wrap: wrap; gap: .75rem; }
.home-card { padding: .95rem 1.15rem; border: 1px solid var(--portal-border); border-radius: .95rem; background: var(--portal-sidebar); }
.metric { min-width: 6rem; display: grid; gap: .1rem; }
.metric strong { font-size: 1.65rem; line-height: 1.1; }
.tree-preview { display: grid; gap: 1.5rem; background: linear-gradient(var(--portal-hover),var(--portal-sidebar)); }
.preview-people { justify-content: center; align-items: center; min-height: 6rem; }
.open-tree { display: inline-flex; align-items: center; gap: .3rem; color: var(--portal-accent); font-size: .875rem; font-weight: 650; }
.branch-card { justify-content: flex-start; }
.branch-meter { display: grid; place-items: center; flex: none; width: 2.6rem; height: 2.6rem; border-radius: 50%; background: conic-gradient(#b8431a var(--branch-progress), var(--portal-border) 0); }
.branch-meter span { display: grid; place-items: center; width: calc(100% - 6px); height: calc(100% - 6px); border-radius: 50%; background: var(--portal-sidebar); font-size: .72rem; font-weight: 720; }
.branch-card .accent-button { margin-inline-start: auto; }
.accent-button { border-radius: 2rem; background: #b8431a; color: #fff; }
.accent-button:hover { background: #8a2e0f; }
.people-row { margin-top: .75rem; }
.person-summary { display: grid; justify-items: center; gap: .35rem; max-width: 8.5rem; text-align: center; font-size: .85rem; }
.home-secondary { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,17rem),1fr)); gap: 1rem; }
.activity-items { display: grid; gap: .55rem; padding-top: .65rem; font-size: .9rem; }
.activity-items li { display: flex; justify-content: space-between; gap: .5rem; align-items: baseline; }
.home-tabs { display: none; }
@media (max-width: 720px) {
  .family-home { padding-bottom: 4rem; }
  .home-tabs { position: fixed; z-index: 30; inset: auto 0 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); align-items: center; gap: .3rem; min-height: 3.8rem; padding: .3rem .6rem calc(.3rem + env(safe-area-inset-bottom)); background: var(--portal-sidebar); border-top: 1px solid var(--portal-border); }
  .home-tabs a { display: grid; place-items: center; gap: .2rem; padding: .35rem; color: var(--portal-muted); font-size: .72rem; font-weight: 650; }
  .home-tabs a[aria-current='page'] { color: var(--portal-accent); }
  .add-tab { display: grid; place-items: center; justify-self: center; width: 2.65rem; height: 2.65rem; border-radius: .8rem; background: #b8431a; color: white; }
  .add-tab:disabled { opacity: .45; }
}
.text-link { color: var(--portal-accent); text-decoration: underline; }
[data-portal-theme='heritage'] .home-heading h1 { font-family: Fraunces, Georgia, serif; }
</style>
