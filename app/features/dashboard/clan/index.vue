<template>
    <div class="space-y-6 text-[#1F1A14]">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 class="text-xl font-semibold tracking-tight">Clan &amp; Cultural Heritage</h1>
                <p class="text-xs text-[#6B5D43]">
                    Record your clan identity, totems, praise poetry, member assignments, and cultural contributions.
                </p>
            </div>
            <div class="flex items-center gap-2">
                <UButton
                    type="button"
                    variant="outline"
                    class="border-[#E2D7BD] text-[#1F1A14] hover:bg-[#EAE0C6] cursor-pointer"
                    :loading="isLoading"
                    @click="loadOverview()"
                >
                    Refresh
                </UButton>
                <UButton
                    v-if="canSubmitStories"
                    type="button"
                    :disabled="isLoading"
                    class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-4 cursor-pointer"
                    @click="contributionModalOpen = true"
                >
                    Add contribution
                </UButton>
            </div>
        </div>

        <p v-if="loadError" class="text-xs text-red-600">{{ loadError }}</p>

        <!-- Clan Identity & Praises -->
        <section class="bg-[#FFFCF6] border border-[#E2D7BD] rounded-xl p-5 space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p class="text-[10.5px] uppercase tracking-wider text-[#6B5D43]">Clan Identity</p>
                    <h2 class="text-lg font-semibold">{{ clanForm.name || 'Family Clan' }}</h2>
                </div>
                <span v-if="clanUpdatedAt" class="text-[11px] text-[#9B8B6A]">
                    Updated {{ formatDate(clanUpdatedAt) }}
                </span>
            </div>

            <form v-if="canEditClan" class="space-y-4" @submit.prevent="saveClan">
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Clan Name *</label>
                        <UInput v-model="clanForm.name" required class="w-full" />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Primary Totem</label>
                        <UInput v-model="clanForm.primaryTotem" placeholder="e.g. Ndlovu / Elephant" class="w-full" />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Secondary Totems</label>
                        <UInput v-model="clanForm.secondaryTotems" placeholder="Comma-separated totems" class="w-full" />
                    </div>
                </div>

                <div>
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Ancestral Origin</label>
                    <UInput v-model="clanForm.origin" placeholder="Homeland, region, or lineage origin" class="w-full" />
                </div>

                <div>
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Clan History</label>
                    <UTextarea v-model="clanForm.history" :rows="3" class="w-full" />
                </div>

                <div>
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Praise Poetry / Izithakazelo</label>
                    <UTextarea v-model="clanForm.praises" :rows="4" class="w-full" />
                </div>

                <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div class="space-y-1.5">
                        <label v-if="canEditOfficialRecords" class="block text-[10.5px] text-[#6B5D43] uppercase">
                            Praise Audio (MP3, WAV, OGG, M4A, WebM — max 15 MB)
                        </label>
                        <input
                            v-if="canEditOfficialRecords"
                            type="file"
                            accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm"
                            class="text-xs"
                            @change="onPraiseAudioChange"
                        />
                        <audio
                            v-if="clanForm.praiseAudioUrl"
                            :src="resolveMediaUrl(clanForm.praiseAudioUrl)"
                            controls
                            class="mt-2 max-w-full"
                        />
                    </div>

                    <UButton
                        type="submit"
                        :loading="isSavingClan"
                        class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                    >
                        {{ canEditOfficialRecords ? 'Save clan details' : 'Propose clan changes' }}
                    </UButton>
                </div>

                <p v-if="clanError" class="text-xs text-red-600">{{ clanError }}</p>
            </form>
            <p v-else-if="!isLoading && !loadError" class="text-sm text-[var(--portal-muted)]">Clan details are unavailable.</p>
        </section>

        <!-- Member Clan & Totem Assignments -->
        <section class="bg-[#FFFCF6] border border-[#E2D7BD] rounded-xl p-5 space-y-4">
            <div>
                <h2 class="text-base font-semibold">Member Clan &amp; Totem Assignments</h2>
                <p v-if="canEditClan" class="text-xs text-[#6B5D43]">Assign or suggest a totem for a family member.</p>
            </div>

            <div v-if="!members.length" class="text-xs text-[#9B8B6A]">
                No family members found in this tree yet.
            </div>

            <div v-else class="divide-y divide-[#E2D7BD]/70">
                <div
                    v-for="member in members"
                    :key="member.id"
                    class="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                    <div>
                        <p class="text-sm font-medium">{{ member.fullName }}</p>
                        <p class="text-[11px] text-[#9B8B6A]">
                            Generation {{ member.generation }}
                            <span v-if="member.totem"> • Current totem: {{ member.totem }}</span>
                        </p>
                    </div>

                    <div v-if="canEditClan" class="flex items-center gap-2">
                        <UInput
                            v-model="memberTotemDrafts[member.id]"
                            placeholder="Totem (e.g. ndlovu)"
                            class="w-44"
                        />
                        <UButton
                            type="button"
                            variant="outline"
                            class="border-[#E2D7BD] text-[#1F1A14] hover:bg-[#EAE0C6] cursor-pointer"
                            :loading="savingMemberId === member.id"
                            @click="assignMember(member.id)"
                        >
                            {{ canEditOfficialRecords ? 'Assign' : 'Suggest' }}
                        </UButton>
                    </div>
                </div>
            </div>
        </section>

        <!-- Cultural Contributions -->
        <section class="bg-[#FFFCF6] border border-[#E2D7BD] rounded-xl p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 class="text-base font-semibold">Cultural Contributions</h2>
                    <p class="text-xs text-[#6B5D43]">Stories, traditions, customs, and praise recordings.</p>
                </div>

                <div class="flex flex-wrap items-center gap-1.5">
                    <button
                        v-for="cat in categories"
                        :key="cat"
                        type="button"
                        class="px-3 py-1 rounded-full text-xs cursor-pointer transition"
                        :class="selectedCategory === cat
                            ? 'bg-[#B8431A] text-white'
                            : 'bg-[#F5EEDF] text-[#6B5D43] hover:bg-[#EAE0C6]'"
                        @click="selectCategory(cat)"
                    >
                        {{ categoryOptions.find(option => option.value === cat)?.label ?? cat }}
                    </button>
                </div>
            </div>

            <div v-if="!contributions.length" class="text-xs text-[#9B8B6A]">
                No cultural contributions recorded yet.
            </div>

            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <article
                    v-for="item in contributions"
                    :key="item.id"
                    class="border border-[#E2D7BD] bg-[#FAF5EA]/60 rounded-lg p-4 space-y-2.5"
                >
                    <div class="flex items-start justify-between gap-2">
                        <div>
                            <span class="text-[10.5px] uppercase tracking-wider text-[#6B5D43]">
                                {{ item.category }}
                            </span>
                            <h3 class="text-sm font-semibold">{{ item.title }}</h3>
                        </div>
                        <span
                            class="text-[10.5px] px-2 py-0.5 rounded-full font-medium"
                            :class="item.isVerified
                                ? 'bg-success/10 text-success'
                                : 'bg-[#EAE0C6] text-[#6B5D43]'"
                        >
                            {{ item.isVerified ? 'Verified' : 'Unverified' }}
                        </span>
                    </div>

                    <p v-if="item.content" class="text-xs text-[#1F1A14] whitespace-pre-line">
                        {{ item.content }}
                    </p>

                    <audio
                        v-if="item.audioUrl"
                        :src="resolveMediaUrl(item.audioUrl)"
                        controls
                        class="w-full"
                    />

                    <div class="pt-2 border-t border-[#E2D7BD]/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
                        <span>
                            {{ item.submittedByName ? `By ${item.submittedByName}` : '' }}
                            {{ item.personName ? ` • ${item.personName}` : '' }}
                        </span>
                        <button
                            v-if="canReviewChanges"
                            type="button"
                            class="text-[#1F1A14] hover:text-[#B8431A] font-medium cursor-pointer"
                            :disabled="verifyingId === item.id"
                            @click="toggleVerify(item)"
                        >
                            {{ item.isVerified ? 'Unverify' : 'Verify' }}
                        </button>
                    </div>
                </article>
            </div>
        </section>

        <AppDialog v-model:open="contributionModalOpen" title="Add a cultural contribution" :busy="isSavingContrib">
            <template #body>
                <form :id="contributionFormId" class="space-y-4" @submit.prevent="createContribution">
                    <UFormField label="Title" required>
                        <UInput v-model="contribForm.title" :maxlength="180" required class="w-full" />
                    </UFormField>

                    <div class="grid gap-3 sm:grid-cols-2">
                        <UFormField label="Category">
                            <USelect v-model="contribForm.category"
                                :items="categoryOptions"
                                value-key="value" class="w-full" />
                        </UFormField>
                        <UFormField label="Family member">
                            <USelect v-model="contribForm.personId" :items="memberSelectItems" value-key="value"
                                placeholder="Choose a family member" class="w-full" />
                        </UFormField>
                    </div>

                    <UFormField label="Content">
                        <UTextarea v-model="contribForm.content" :rows="4" class="w-full" />
                    </UFormField>

                    <UFormField label="Audio file (optional)">
                        <input type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm"
                            class="w-full min-w-0 text-sm" @change="onContribAudioChange" />
                    </UFormField>

                    <p v-if="contribError" role="alert" class="text-sm text-red-700">{{ contribError }}</p>
                </form>
            </template>
            <template #footer>
                <UButton type="button" variant="ghost" color="neutral" :disabled="isSavingContrib" @click="contributionModalOpen = false">Cancel</UButton>
                <UButton type="submit" :form="contributionFormId" :loading="isSavingContrib" class="dialog-primary">Save contribution</UButton>
            </template>
        </AppDialog>
    </div>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
import { computed, reactive, ref, useId, watch } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { useRuntimeConfig, useToast } from '#imports'
import { treeApiFactory } from '../tree/api'

interface TotemOption {
    id: string
    englishName: string
    vernac: string
    meaning?: string | null
    isCustom: boolean
}

const totems = ref<TotemOption[]>([])

async function assignMember(personId: string): Promise<void> {
    if (!canEditClan.value || !overviewTreeId.value || savingMemberId.value) return
    savingMemberId.value = personId
    const rawTotem = memberTotemDrafts[personId]?.trim() || ''

    try {
        let resolvedTotem: string | null = rawTotem || null

        if (rawTotem && canEditOfficialRecords.value) {
            if (!totems.value.length) totems.value = await $fetch<TotemOption[]>('/api/totems')
            const existsInList = totems.value.some(
                (t) =>
                    t.vernac.toLowerCase() === rawTotem.toLowerCase() ||
                    t.englishName.toLowerCase() === rawTotem.toLowerCase()
            )

            if (!existsInList) {
                const created = await $fetch<TotemOption>('/api/totems', {
                    method: 'POST',
                    credentials: 'include',
                    body: {
                        vernacularName: rawTotem,
                        englishName: rawTotem,
                        meaning: 'Custom family totem.',
                    },
                })
                totems.value.push(created)
                resolvedTotem = created.vernac
            }
        }

        const response = await $fetch.raw<{ totem: string | null }>(`/api/clan/members/${personId}`, {
            method: 'PUT',
            credentials: 'include',
            body: {
                treeId: overviewTreeId.value,
                clanId: clanId.value,
                totem: resolvedTotem,
            },
        })

        if (response.status === 202) {
            toast.add({ title: 'Totem suggestion submitted', color: 'success' })
            return
        }
        members.value = members.value.map((m) =>
            m.id === personId ? { ...m, clanId: clanId.value, totem: response._data?.totem ?? null } : m
        )
        toast.add({ title: 'Member totem updated', color: 'success' })
    } catch (err: any) {
        toast.add({
            title: 'Could not update totem',
            description: err?.data?.message ?? err?.message ?? 'Check totem name and try again.',
            color: 'error',
        })
    } finally {
        savingMemberId.value = null
    }
}


interface ClanInfo {
    id: string
    treeId: string
    name: string
    primaryTotem?: string | null
    secondaryTotems?: string | null
    origin?: string | null
    history?: string | null
    praises?: string | null
    praiseAudioUrl?: string | null
    updatedAt: string
}

interface ClanMemberItem {
    id: string
    firstName: string
    lastName: string
    fullName: string
    generation: number
    clanId?: string | null
    totem?: string | null
}

interface ContributionItem {
    id: string
    clanId?: string | null
    category: string
    title: string
    content?: string | null
    audioUrl?: string | null
    personId?: string | null
    personName?: string | null
    submittedByName?: string | null
    isVerified: boolean
    verifiedAt?: string | null
    createdAt: string
}

interface ClanOverviewResponse {
    treeId: string
    clan: ClanInfo | null
    canEditOfficialRecords: boolean
    canSubmitChanges: boolean
    canSubmitStories: boolean
    canReviewChanges: boolean
    members: ClanMemberItem[]
    contributions: ContributionItem[]
}

const toast = useToast()
const config = useRuntimeConfig()
const { data: summary, isPending: summaryPending } = treeApiFactory.queries.useDashboardSummary()
const activeTreeId = computed(() => summary.value?.tree?.id)
const queryClient = useQueryClient()
const overviewTreeId = ref<string | null>(null)
const canEditOfficialRecords = ref(false)
const canSubmitChanges = ref(false)
const canSubmitStories = ref(false)
const canReviewChanges = ref(false)
const canEditClan = computed(() => canEditOfficialRecords.value || canSubmitChanges.value)
let overviewRequest: AbortController | undefined

const categoryOptions = useLookupOptions<string>('clan-categories', [
    'Story', 'Tradition', 'Custom', { label: 'Praise audio', value: 'PraiseAudio' },
])
const categories = computed(() => ['All', ...categoryOptions.value.map(option => option.value)])
const selectedCategory = ref('All')

const isLoading = ref(true)
const loadError = ref('')
const clanId = ref<string | null>(null)
const clanUpdatedAt = ref<string | null>(null)
const members = ref<ClanMemberItem[]>([])
const contributions = ref<ContributionItem[]>([])
const memberTotemDrafts = reactive<Record<string, string>>({})

const clanForm = reactive({
    name: '',
    primaryTotem: '',
    secondaryTotems: '',
    origin: '',
    history: '',
    praises: '',
    praiseAudioUrl: '' as string | null,
})
const praiseAudioFile = ref<File | null>(null)
const isSavingClan = ref(false)
const clanError = ref('')
const savingMemberId = ref<string | null>(null)

const contributionModalOpen = ref(false)
const contributionFormId = useId()
const isSavingContrib = ref(false)
const contribError = ref('')
const contribAudioFile = ref<File | null>(null)
const verifyingId = ref<string | null>(null)

const contribForm = reactive({
    title: '',
    category: categoryOptions.value[0]?.value ?? '',
    personId: undefined as string | undefined,
    content: '',
})

const memberSelectItems = computed(() =>
    members.value.map((m) => ({
        label: m.fullName,
        value: m.id,
    }))
)

function resolveMediaUrl(url?: string | null): string {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    const apiBase = (config.public as { apiBase?: string })?.apiBase ?? ''
    return apiBase ? `${apiBase.replace(/\/$/, '')}${url}` : url
}

function formatDate(iso?: string | null): string {
    if (!iso) return ''
    return new Date(iso).toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

function onPraiseAudioChange(e: Event): void {
    const input = e.target as HTMLInputElement
    praiseAudioFile.value = input.files?.[0] ?? null
}

function onContribAudioChange(e: Event): void {
    const input = e.target as HTMLInputElement
    contribAudioFile.value = input.files?.[0] ?? null
}

async function loadOverview(): Promise<void> {
    overviewRequest?.abort()
    const request = new AbortController()
    overviewRequest = request
    isLoading.value = true
    loadError.value = ''
    try {
        const query: Record<string, string> = {}
        if (selectedCategory.value && selectedCategory.value !== 'All') {
            query.category = selectedCategory.value
        }
        if (activeTreeId.value) {
            query.treeId = activeTreeId.value
        }

        const res = await $fetch<ClanOverviewResponse>('/api/clan', {
            query,
            credentials: 'include',
            signal: request.signal,
        })
        if (request.signal.aborted) return

        overviewTreeId.value = res.treeId
        canEditOfficialRecords.value = res.canEditOfficialRecords
        canSubmitChanges.value = res.canSubmitChanges
        canSubmitStories.value = res.canSubmitStories
        canReviewChanges.value = res.canReviewChanges

        clanId.value = res.clan?.id ?? null
        clanUpdatedAt.value = res.clan?.updatedAt ?? null
        clanForm.name = res.clan?.name ?? ''
        clanForm.primaryTotem = res.clan?.primaryTotem ?? ''
        clanForm.secondaryTotems = res.clan?.secondaryTotems ?? ''
        clanForm.origin = res.clan?.origin ?? ''
        clanForm.history = res.clan?.history ?? ''
        clanForm.praises = res.clan?.praises ?? ''
        clanForm.praiseAudioUrl = res.clan?.praiseAudioUrl ?? null

        members.value = res.members ?? []
        for (const m of members.value) {
            memberTotemDrafts[m.id] = m.totem ?? ''
        }

        contributions.value = res.contributions ?? []
    } catch (err: any) {
        if (!request.signal.aborted) {
            loadError.value = err?.data?.message ?? 'Could not load clan overview.'
        }
    } finally {
        if (!request.signal.aborted) isLoading.value = false
    }
}

async function saveClan(): Promise<void> {
    if (!canEditClan.value || !overviewTreeId.value || !clanForm.name.trim() || isSavingClan.value) return
    isSavingClan.value = true
    clanError.value = ''

    try {
        if (canEditOfficialRecords.value && praiseAudioFile.value) {
            const fd = new FormData()
            fd.append('file', praiseAudioFile.value)
            const audioRes = await $fetch<{ praiseAudioUrl: string }>('/api/clan/praise-audio', {
                method: 'POST',
                query: { treeId: overviewTreeId.value },
                credentials: 'include',
                body: fd,
            })
            clanForm.praiseAudioUrl = audioRes.praiseAudioUrl
            praiseAudioFile.value = null
        }

        const response = await $fetch.raw<ClanInfo>('/api/clan', {
            method: 'PUT',
            credentials: 'include',
            body: {
                treeId: overviewTreeId.value,
                name: clanForm.name.trim(),
                primaryTotem: clanForm.primaryTotem.trim() || null,
                secondaryTotems: clanForm.secondaryTotems.trim() || null,
                origin: clanForm.origin.trim() || null,
                history: clanForm.history.trim() || null,
                praises: clanForm.praises.trim() || null,
                praiseAudioUrl: clanForm.praiseAudioUrl,
            },
        })

        if (response.status === 202) {
            toast.add({ title: 'Clan changes submitted', color: 'success' })
        } else {
            clanId.value = response._data?.id ?? clanId.value
            clanUpdatedAt.value = response._data?.updatedAt ?? null
            toast.add({ title: 'Clan details saved', color: 'success' })
        }
    } catch (err: any) {
        clanError.value = err?.data?.message ?? err?.message ?? 'Could not save clan details.'
    } finally {
        isSavingClan.value = false
    }
}

async function createContribution(): Promise<void> {
    const treeId = overviewTreeId.value
    if (!canSubmitStories.value || !treeId || !contribForm.title.trim() || isSavingContrib.value) return
    isSavingContrib.value = true
    contribError.value = ''

    try {
        const fd = new FormData()
        fd.append('Title', contribForm.title.trim())
        fd.append('Category', contribForm.category)
        if (contribForm.content.trim()) fd.append('Content', contribForm.content.trim())
        if (contribForm.personId) fd.append('PersonId', contribForm.personId)
        fd.append('TreeId', treeId)
        if (contribAudioFile.value) fd.append('AudioFile', contribAudioFile.value)

        const created = await $fetch<ContributionItem>('/api/clan/contributions', {
            method: 'POST',
            credentials: 'include',
            body: fd,
        })

        if (selectedCategory.value === 'All' || selectedCategory.value === created.category) {
            contributions.value.unshift(created)
        } else {
            selectCategory(created.category)
        }
        void queryClient.invalidateQueries({ queryKey: ['activity', treeId] })
        contribForm.title = ''
        contribForm.category = categoryOptions.value[0]?.value ?? ''
        contribForm.personId = undefined
        contribForm.content = ''
        contribAudioFile.value = null
        contributionModalOpen.value = false
        toast.add({ title: 'Contribution added', color: 'success' })
    } catch (err: any) {
        contribError.value = err?.data?.message ?? err?.message ?? 'Could not save contribution.'
    } finally {
        isSavingContrib.value = false
    }
}

async function toggleVerify(item: ContributionItem): Promise<void> {
    const treeId = overviewTreeId.value
    if (!canReviewChanges.value || !treeId || verifyingId.value) return
    verifyingId.value = item.id
    const nextVerified = !item.isVerified
    try {
        await $fetch(`/api/clan/contributions/${item.id}/verify`, {
            method: 'PATCH',
            query: {
                verified: String(nextVerified),
                treeId,
            },
            credentials: 'include',
        })

        void queryClient.invalidateQueries({ queryKey: ['activity', treeId] })
        contributions.value = contributions.value.map((c) =>
            c.id === item.id ? { ...c, isVerified: nextVerified } : c
        )
        toast.add({
            title: nextVerified ? 'Contribution verified' : 'Verification removed',
            color: 'success',
        })
    } catch (err: any) {
        toast.add({
            title: 'Could not update verification',
            description: err?.data?.message ?? err?.message ?? 'Please try again.',
            color: 'error',
        })
    } finally {
        verifyingId.value = null
    }
}

watch(categoryOptions, choices => {
    if (!choices.some(option => option.value === contribForm.category))
        contribForm.category = choices[0]?.value ?? ''
})

function selectCategory(cat: string): void {
    selectedCategory.value = cat
    loadOverview()
}

watch([summaryPending, activeTreeId], ([pending, id], [, previousId]) => {
    if (id !== previousId) {
        overviewTreeId.value = null
        canEditOfficialRecords.value = false
        canSubmitChanges.value = false
        canSubmitStories.value = false
        canReviewChanges.value = false
        contributionModalOpen.value = false
    }
    if (!pending) void loadOverview()
}, { immediate: true })
</script>
