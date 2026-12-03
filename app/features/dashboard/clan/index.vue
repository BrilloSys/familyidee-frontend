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
                    type="button"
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

            <form class="space-y-4" @submit.prevent="saveClan">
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
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase">
                            Praise Audio (MP3, WAV, OGG, M4A, WebM — max 15 MB)
                        </label>
                        <input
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
                        Save clan details
                    </UButton>
                </div>

                <p v-if="clanError" class="text-xs text-red-600">{{ clanError }}</p>
            </form>
        </section>

        <!-- Member Clan & Totem Assignments -->
        <section class="bg-[#FFFCF6] border border-[#E2D7BD] rounded-xl p-5 space-y-4">
            <div>
                <h2 class="text-base font-semibold">Member Clan &amp; Totem Assignments</h2>
                <p class="text-xs text-[#6B5D43]">Assign a totem or vernacular/English totem name to each family member.</p>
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

                    <div class="flex items-center gap-2">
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
                            Assign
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
                        {{ cat }}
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
                                ? 'bg-emerald-100 text-emerald-800'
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

        <!-- Add Contribution Modal -->
        <UModal v-model:open="contributionModalOpen">
            <template #content>
                <div class="p-5 bg-[#FFFCF6] text-[#1F1A14] space-y-4">
                    <h2 class="text-base font-semibold">Add Cultural Contribution</h2>

                    <form class="space-y-3.5" @submit.prevent="createContribution">
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Title *</label>
                            <UInput v-model="contribForm.title" required class="w-full" />
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Category</label>
                                <select
                                    v-model="contribForm.category"
                                    class="w-full bg-[#FFFCF6] border border-[#E2D7BD] rounded-md px-2.5 py-2 text-xs"
                                >
                                    <option value="Story">Story</option>
                                    <option value="Tradition">Tradition</option>
                                    <option value="Custom">Custom</option>
                                    <option value="PraiseAudio">PraiseAudio</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Family Member</label>
                                <USelect
                                    v-model="contribForm.personId"
                                    :items="memberSelectItems"
                                    value-key="value"
                                    label-key="label"
                                    placeholder="Optional"
                                    class="w-full"
                                />
                            </div>
                        </div>

                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Content</label>
                            <UTextarea v-model="contribForm.content" :rows="4" class="w-full" />
                        </div>

                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Audio File (Optional)</label>
                            <input
                                type="file"
                                accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm"
                                class="text-xs"
                                @change="onContribAudioChange"
                            />
                        </div>

                        <p v-if="contribError" class="text-xs text-red-600">{{ contribError }}</p>

                        <div class="flex justify-end gap-2 pt-2">
                            <UButton
                                type="button"
                                variant="ghost"
                                class="text-[#6B5D43] cursor-pointer"
                                :disabled="isSavingContrib"
                                @click="contributionModalOpen = false"
                            >
                                Cancel
                            </UButton>
                            <UButton
                                type="submit"
                                :loading="isSavingContrib"
                                class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                            >
                                Save contribution
                            </UButton>
                        </div>
                    </form>
                </div>
            </template>
        </UModal>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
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

async function loadTotems(): Promise<void> {
    totems.value = await $fetch<TotemOption[]>('/api/totems', {
        credentials: 'include',
    })
}

async function createCustomTotem(payload: {
    vernacularName: string
    englishName?: string
    meaning?: string
}): Promise<TotemOption> {
    const created = await $fetch<TotemOption>('/api/totems', {
        method: 'POST',
        credentials: 'include',
        body: {
            vernacularName: payload.vernacularName.trim(),
            englishName: payload.englishName?.trim() || null,
            meaning: payload.meaning?.trim() || null,
        },
    })

    if (!totems.value.some((t) => t.id === created.id)) {
        totems.value.push(created)
    }

    return created
}

async function assignMember(personId: string): Promise<void> {
    savingMemberId.value = personId
    const rawTotem = memberTotemDrafts[personId]?.trim() || ''

    try {
        let resolvedTotem: string | null = rawTotem || null

        if (rawTotem) {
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

        const updated = await $fetch<{ id: string; totem: string | null }>(`/api/clan/members/${personId}`, {
            method: 'PUT',
            credentials: 'include',
            body: {
                treeId: activeTreeId.value,
                clanId: clanId.value,
                totem: resolvedTotem,
            },
        })

        members.value = members.value.map((m) =>
            m.id === personId ? { ...m, clanId: clanId.value, totem: updated.totem } : m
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
    clan: ClanInfo
    members: ClanMemberItem[]
    contributions: ContributionItem[]
}

const toast = useToast()
const config = useRuntimeConfig()
const { data: summary } = treeApiFactory.queries.useDashboardSummary()
const activeTreeId = computed<string | null>(() => summary.value?.tree?.id ?? null)

const categories = ['All', 'Story', 'Tradition', 'Custom', 'PraiseAudio']
const selectedCategory = ref('All')

const isLoading = ref(false)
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
const isSavingContrib = ref(false)
const contribError = ref('')
const contribAudioFile = ref<File | null>(null)
const verifyingId = ref<string | null>(null)

const contribForm = reactive({
    title: '',
    category: 'Story',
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
        })

        clanId.value = res.clan.id
        clanUpdatedAt.value = res.clan.updatedAt
        clanForm.name = res.clan.name
        clanForm.primaryTotem = res.clan.primaryTotem ?? ''
        clanForm.secondaryTotems = res.clan.secondaryTotems ?? ''
        clanForm.origin = res.clan.origin ?? ''
        clanForm.history = res.clan.history ?? ''
        clanForm.praises = res.clan.praises ?? ''
        clanForm.praiseAudioUrl = res.clan.praiseAudioUrl ?? null

        members.value = res.members ?? []
        for (const m of members.value) {
            memberTotemDrafts[m.id] = m.totem ?? ''
        }

        contributions.value = res.contributions ?? []
    } catch (err: any) {
        loadError.value = err?.data?.message ?? err?.message ?? 'Could not load clan overview.'
    } finally {
        isLoading.value = false
    }
}

async function saveClan(): Promise<void> {
    if (!clanForm.name.trim()) return
    isSavingClan.value = true
    clanError.value = ''

    try {
        if (praiseAudioFile.value) {
            const fd = new FormData()
            fd.append('file', praiseAudioFile.value)
            const audioRes = await $fetch<{ praiseAudioUrl: string }>('/api/clan/praise-audio', {
                method: 'POST',
                query: activeTreeId.value ? { treeId: activeTreeId.value } : undefined,
                credentials: 'include',
                body: fd,
            })
            clanForm.praiseAudioUrl = audioRes.praiseAudioUrl
            praiseAudioFile.value = null
        }

        const updated = await $fetch<ClanInfo>('/api/clan', {
            method: 'PUT',
            credentials: 'include',
            body: {
                treeId: activeTreeId.value,
                name: clanForm.name.trim(),
                primaryTotem: clanForm.primaryTotem.trim() || null,
                secondaryTotems: clanForm.secondaryTotems.trim() || null,
                origin: clanForm.origin.trim() || null,
                history: clanForm.history.trim() || null,
                praises: clanForm.praises.trim() || null,
                praiseAudioUrl: clanForm.praiseAudioUrl,
            },
        })

        clanUpdatedAt.value = updated.updatedAt
        toast.add({ title: 'Clan details saved', color: 'success' })
    } catch (err: any) {
        clanError.value = err?.data?.message ?? err?.message ?? 'Could not save clan details.'
    } finally {
        isSavingClan.value = false
    }
}

async function createContribution(): Promise<void> {
    if (!contribForm.title.trim()) return
    isSavingContrib.value = true
    contribError.value = ''

    try {
        const fd = new FormData()
        fd.append('Title', contribForm.title.trim())
        fd.append('Category', contribForm.category)
        if (contribForm.content.trim()) fd.append('Content', contribForm.content.trim())
        if (contribForm.personId) fd.append('PersonId', contribForm.personId)
        if (activeTreeId.value) fd.append('TreeId', activeTreeId.value)
        if (contribAudioFile.value) fd.append('AudioFile', contribAudioFile.value)

        const created = await $fetch<ContributionItem>('/api/clan/contributions', {
            method: 'POST',
            credentials: 'include',
            body: fd,
        })

        contributions.value.unshift(created)
        contribForm.title = ''
        contribForm.category = 'Story'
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
    verifyingId.value = item.id
    const nextVerified = !item.isVerified
    try {
        await $fetch(`/api/clan/contributions/${item.id}/verify`, {
            method: 'PATCH',
            query: {
                verified: String(nextVerified),
                ...(activeTreeId.value ? { treeId: activeTreeId.value } : {}),
            },
            credentials: 'include',
        })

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

function selectCategory(cat: string): void {
    selectedCategory.value = cat
    loadOverview()
}

watch(activeTreeId, (id, prev) => {
    if (id && id !== prev) {
        loadOverview()
    }
})

onMounted(() => {
    loadOverview()
})
</script>