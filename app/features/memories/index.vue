<template>
    <div class="min-h-screen bg-[var(--portal-panel)] text-[var(--portal-ink)] p-6 md:p-8">
        <div class="max-w-6xl mx-auto space-y-6">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--portal-border)] pb-5">
                <div>
                    <p class="text-[11px] uppercase tracking-wider text-[var(--portal-muted)]">Family Archive</p>
                    <h1 class="text-2xl md:text-3xl font-bold text-[var(--portal-ink)]">Memories</h1>
                    <p class="text-sm text-[var(--portal-muted)] mt-0.5">
                        Moments, milestones, and stories tied to your family tree.
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                    <div class="inline-flex rounded-lg border border-[var(--portal-border)] bg-[var(--portal-hover)] p-0.5 text-xs">
                        <button
                            type="button"
                            class="px-3 py-1.5 rounded-md font-medium cursor-pointer transition"
                            :class="viewMode === 'grid' ? 'bg-[var(--portal-panel)] text-[var(--portal-ink)] shadow-xs' : 'text-[var(--portal-muted)]'"
                            @click="viewMode = 'grid'"
                        >
                            Grid
                        </button>
                        <button
                            type="button"
                            class="px-3 py-1.5 rounded-md font-medium cursor-pointer transition"
                            :class="viewMode === 'timeline' ? 'bg-[var(--portal-panel)] text-[var(--portal-ink)] shadow-xs' : 'text-[var(--portal-muted)]'"
                            @click="viewMode = 'timeline'"
                        >
                            Timeline
                        </button>
                    </div>

                    <UButton
                        :to="backTo"
                        variant="outline"
                        color="neutral"
                        class="border-[var(--portal-border)] text-[var(--portal-ink)] hover:bg-[var(--portal-active)] cursor-pointer"
                    >
                        Back to Tree
                    </UButton>
                    <UButton
                        v-if="canManage"
                        class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-3xl px-5 cursor-pointer"
                        @click="openCreateModal"
                    >
                        + New Memory
                    </UButton>
                </div>
            </div>

            <!-- Filter Bar -->
            <div class="bg-[var(--portal-hover)] border border-[var(--portal-border)] rounded-lg p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div class="flex flex-col sm:flex-row gap-3 flex-1">
                    <UInput
                        v-model="searchQuery"
                        icon="i-lucide-search"
                        placeholder="Search title, story, or place..."
                        class="sm:max-w-xs w-full bg-[var(--portal-panel)]"
                    />

                    <USelect
                        v-model="selectedPersonFilter"
                        :items="personFilterItems"
                        value-key="value"
                        label-key="label"
                        placeholder="Filter by family member"
                        class="sm:max-w-xs w-full"
                    />
                </div>

                <div class="flex items-center justify-between sm:justify-end gap-3 text-xs text-[var(--portal-muted)]">
                    <span>{{ displayedMemories.length }} {{ displayedMemories.length === 1 ? 'memory' : 'memories' }}</span>
                    <button
                        v-if="searchQuery || selectedPersonFilter"
                        type="button"
                        class="text-[var(--portal-accent)] font-medium hover:underline cursor-pointer"
                        @click="clearFilters"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            <!-- Loading / Error / Empty States -->
            <div v-if="isLoading" class="py-12 text-center text-sm text-[var(--portal-muted)]">
                Loading memories…
            </div>

            <div v-else-if="loadError" class="bg-[var(--portal-hover)] border border-[var(--portal-border)] rounded-lg p-6 text-center space-y-3">
                <p class="text-sm text-red-600">{{ loadError }}</p>
                <UButton
                    size="xs"
                    variant="outline"
                    color="neutral"
                    class="cursor-pointer"
                    @click="loadData"
                >
                    Try again
                </UButton>
            </div>

            <div v-else-if="displayedMemories.length === 0" class="bg-[var(--portal-hover)]/60 border border-[var(--portal-border)] rounded-lg p-10 text-center space-y-3">
                <p class="text-base font-semibold text-[var(--portal-ink)]">No memories found</p>
                <p class="text-sm text-[#9B8B6A] max-w-md mx-auto">
                    {{ searchQuery || selectedPersonFilter ? 'Try changing the search or family member filter.' : 'Family stories and milestones will appear here.' }}
                </p>
                <UButton
                    v-if="canManage && !memories.length"
                    class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-3xl px-5 cursor-pointer"
                    @click="openCreateModal"
                >
                    Add your first memory
                </UButton>
            </div>

            <!-- Timeline View -->
            <div v-else-if="viewMode === 'timeline'" class="relative pl-6 border-l-2 border-[var(--portal-border)] space-y-6">
                <article
                    v-for="memory in displayedMemories"
                    :key="memory.id"
                    class="relative bg-[var(--portal-hover)] border border-[var(--portal-border)] rounded-lg p-5 space-y-3"
                >
                    <span class="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full bg-[var(--portal-accent)] ring-4 ring-[var(--portal-panel)]" />

                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded text-xs font-bold bg-[var(--portal-panel)] border border-[var(--portal-border)] text-[#8A2E0F]">
                                {{ memory.year ?? 'Year unknown' }}
                            </span>
                            <UBadge
                                v-for="tag in getMemoryTags(memory)"
                                :key="tag"
                                :ui="{ base: 'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-0.5 text-xs' }"
                            >
                                {{ tag }}
                            </UBadge>
                        </div>

                        <div v-if="canManage" class="flex items-center gap-1 shrink-0">
                            <UButton
                                icon="i-lucide-pencil" aria-label="Edit memory"
                                size="xs"
                                color="neutral"
                                variant="ghost"
                                class="text-[var(--portal-muted)] hover:text-[var(--portal-ink)] cursor-pointer"
                                @click="openEditModal(memory)"
                            />
                            <UButton
                                icon="i-lucide-trash-2" aria-label="Delete memory"
                                size="xs"
                                color="neutral"
                                variant="ghost"
                                :loading="deletingId === memory.id"
                                class="text-[var(--portal-muted)] hover:text-red-600 cursor-pointer"
                                @click="removeMemory(memory.id)"
                            />
                        </div>
                    </div>

                    <h2 class="text-lg font-bold text-[var(--portal-brand)]">{{ memory.title }}</h2>
                    <p v-if="memory.location" class="text-xs text-[#8A2E0F]">{{ memory.location }}</p>
                    <p v-if="memory.story" class="text-sm text-[var(--portal-ink)]/90 whitespace-pre-line leading-relaxed">
                        {{ memory.story }}
                    </p>

                    <div v-if="memory.photoUrl || memory.videoUrl || memory.audioUrl" class="space-y-2 pt-1">
                        <img
                            v-if="memory.photoUrl"
                            :src="resolveMediaUrl(memory.photoUrl)"
                            :alt="memory.title"
                            class="max-h-64 w-full rounded object-cover"
                        />
                        <video
                            v-if="memory.videoUrl"
                            :src="resolveMediaUrl(memory.videoUrl)"
                            controls
                            preload="metadata"
                            class="max-h-64 w-full rounded bg-black"
                        />
                        <audio
                            v-if="memory.audioUrl"
                            :src="resolveMediaUrl(memory.audioUrl)"
                            controls
                            preload="metadata"
                            class="w-full"
                        />
                    </div>

                    <div class="pt-3 border-t border-[var(--portal-border)]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
                        <span>Added {{ formatDate(memory.createdAt) }}</span>
                        <div class="flex items-center gap-3">
                            <a
                                :href="getWhatsAppShareUrl(memory)"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
                            >
                                WhatsApp
                            </a>
                            <a
                                :href="getEmailShareUrl(memory)"
                                class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
                            >
                                Email
                            </a>
                        </div>
                    </div>
                </article>
            </div>

            <!-- Memories Grid -->
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <article
                    v-for="memory in displayedMemories"
                    :key="memory.id"
                    class="bg-[var(--portal-hover)] border border-[var(--portal-border)] rounded-lg p-5 flex flex-col justify-between gap-4"
                >
                    <div class="space-y-2.5">
                        <div class="flex items-start justify-between gap-3">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="px-2.5 py-0.5 rounded text-xs font-medium bg-[var(--portal-panel)] border border-[var(--portal-border)] text-[var(--portal-muted)]">
                                    {{ memory.year ?? 'Year unknown' }}
                                </span>
                                <UBadge
                                    v-for="tag in getMemoryTags(memory)"
                                    :key="tag"
                                    :ui="{ base: 'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-0.5 text-xs' }"
                                >
                                    {{ tag }}
                                </UBadge>
                            </div>

                            <div v-if="canManage" class="flex items-center gap-1 shrink-0">
                                <UButton
                                    icon="i-lucide-pencil" aria-label="Edit memory"
                                    size="xs"
                                    color="neutral"
                                    variant="ghost"
                                    class="text-[var(--portal-muted)] hover:text-[var(--portal-ink)] cursor-pointer"
                                    @click="openEditModal(memory)"
                                />
                                <UButton
                                    icon="i-lucide-trash-2" aria-label="Delete memory"
                                    size="xs"
                                    color="neutral"
                                    variant="ghost"
                                    :loading="deletingId === memory.id"
                                    class="text-[var(--portal-muted)] hover:text-red-600 cursor-pointer"
                                    @click="removeMemory(memory.id)"
                                />
                            </div>
                        </div>

                        <h2 class="text-lg font-bold text-[var(--portal-brand)]">{{ memory.title }}</h2>

                        <p v-if="memory.location" class="text-xs text-[#8A2E0F]">
                            {{ memory.location }}
                        </p>

                        <p v-if="memory.story" class="text-sm text-[var(--portal-ink)]/90 whitespace-pre-line leading-relaxed">
                            {{ memory.story }}
                        </p>

                        <div v-if="memory.photoUrl || memory.videoUrl || memory.audioUrl" class="pt-1 space-y-2">
                            <img
                                v-if="memory.photoUrl"
                                :src="resolveMediaUrl(memory.photoUrl)"
                                :alt="memory.title"
                                class="max-h-64 w-full rounded object-cover"
                            />
                            <video
                                v-if="memory.videoUrl"
                                :src="resolveMediaUrl(memory.videoUrl)"
                                controls
                                preload="metadata"
                                class="max-h-64 w-full rounded bg-black"
                            />
                            <audio
                                v-if="memory.audioUrl"
                                :src="resolveMediaUrl(memory.audioUrl)"
                                controls
                                preload="metadata"
                                class="w-full"
                            />
                        </div>
                    </div>

    <div class="pt-3 border-t border-[var(--portal-border)]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
    <span>Added {{ formatDate(memory.createdAt) }}</span>
    <div class="flex flex-wrap items-center gap-3">
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium cursor-pointer"
            @click="shareMediaFile(memory)"
        >
            Share File
        </button>
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium cursor-pointer"
            @click="downloadMediaFile(memory)"
        >
            Download
        </button>
        <a
            :href="getWhatsAppShareUrl(memory)"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
        >
            WhatsApp
        </a>
        <a
            :href="getEmailShareUrl(memory)"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
        >
            Email
        </a>
        <NuxtLink
            v-if="memory.personId"
            :to="`/memories?personId=${memory.personId}`"
            class="text-[var(--portal-accent)] hover:underline"
        >
            More for {{ memory.personName }}
        </NuxtLink>
    </div>
</div>
    <!-- <div class="flex flex-wrap items-center gap-3">
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium cursor-pointer"
            @click="shareMediaFile(memory)"
        >
            Share File
        </button>
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium cursor-pointer"
            @click="copyMediaLink(memory)"
        >
            Copy Link
        </button>
        <a
            :href="getWhatsAppShareUrl(memory)"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
        >
            WhatsApp
        </a>
        <a
            :href="getEmailShareUrl(memory)"
            class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
        >
            Email
        </a>
        <NuxtLink
            v-if="memory.personId"
            :to="`/memories?personId=${memory.personId}`"
            class="text-[var(--portal-accent)] hover:underline"
        >
            More for {{ memory.personName }}
        </NuxtLink>
    </div>
</div> -->

                    <!-- <div class="pt-3 border-t border-[var(--portal-border)]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
                        <span>Added {{ formatDate(memory.createdAt) }}</span>
                        <div class="flex items-center gap-3">
                            <a
                                :href="getWhatsAppShareUrl(memory)"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
                            >
                                WhatsApp
                            </a>
                            <a
                                :href="getEmailShareUrl(memory)"
                                class="text-[var(--portal-ink)] hover:text-[var(--portal-accent)] font-medium"
                            >
                                Email
                            </a>
                            <NuxtLink
                                v-if="memory.personId"
                                :to="`/memories?personId=${memory.personId}`"
                                class="text-[var(--portal-accent)] hover:underline"
                            >
                                More for {{ memory.personName }}
                            </NuxtLink>
                        </div>
                    </div> -->
                </article>
            </div>
        </div>

        <AppDialog v-model:open="modalOpen" :title="editingId ? 'Edit memory' : 'Add a memory'" :busy="isSaving">
            <template #body>
                <form :id="formId" class="space-y-4" @submit.prevent="saveMemory">
                    <UFormField label="Title" required>
                        <UInput v-model="form.title" required :maxlength="200"
                            placeholder="e.g. Naming ceremony in Soweto" class="w-full" />
                    </UFormField>

                    <div class="grid gap-3 sm:grid-cols-2">
                        <UFormField label="Year">
                            <UInput v-model="form.year" type="number" placeholder="1985" class="w-full" />
                        </UFormField>
                        <UFormField label="Location">
                            <UInput v-model="form.location" :maxlength="200" placeholder="Johannesburg" class="w-full" />
                        </UFormField>
                    </div>

                    <UFormField label="Story">
                        <UTextarea v-model="form.story" :rows="4" :maxlength="4000"
                            placeholder="Write down the memory, a detail, or a quote…" class="w-full" />
                    </UFormField>

                    <UFormField label="Primary family member">
                        <USelectMenu v-model="form.personId" :items="personSelectItems" value-key="value" clear
                            placeholder="Choose a family member" class="w-full" />
                    </UFormField>

                    <UFormField label="Tag additional family members">
                        <USelectMenu v-model="selectedPersonIds" :items="personSelectItems" value-key="value"
                            multiple clear placeholder="Search family members" class="w-full" />
                    </UFormField>

                    <fieldset v-if="!editingId">
                        <legend class="mb-2 text-sm font-medium">Attachments</legend>
                        <div class="grid gap-2 sm:grid-cols-3">
                            <label v-for="field in mediaFields" :key="field.name" class="memory-attachment">
                                <UIcon :name="field.icon" class="size-4 shrink-0" />
                                <input type="file" class="sr-only" :aria-label="field.label" :accept="field.accept"
                                    @change="selectFile(field.name, $event)" />
                                <span class="min-w-0">
                                    <strong>{{ field.label }}</strong>
                                    <span class="block truncate text-xs" :title="attachments[field.name]?.name">
                                        {{ attachments[field.name]?.name || 'Choose file' }}
                                    </span>
                                </span>
                            </label>
                        </div>
                    </fieldset>

                    <p v-if="formError" role="alert" class="text-sm text-red-700">{{ formError }}</p>
                </form>
            </template>
            <template #footer>
                <UButton type="button" variant="ghost" color="neutral" :disabled="isSaving" @click="modalOpen = false">Cancel</UButton>
                <UButton type="submit" :form="formId" :loading="isSaving" :disabled="!form.title.trim() || !canManage"
                    class="dialog-primary">{{ editingId ? 'Save changes' : 'Save memory' }}</UButton>
            </template>
        </AppDialog>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { useRoute, useRouter, useRuntimeConfig, useToast } from '#imports'
import { treeApiFactory } from '../dashboard/tree/api'

interface TaggedPerson {
    id: string
    name: string
}

interface MemoryItem {
    id: string
    title: string
    story?: string | null
    location?: string | null
    year?: number | null
    personId?: string | null
    personName?: string | null
    taggedPersonIds?: string[]
    taggedPeople?: TaggedPerson[]
    photoUrl?: string | null
    videoUrl?: string | null
    audioUrl?: string | null
    createdAt: string
}

withDefaults(defineProps<{ backTo?: string }>(), { backTo: '/tree' })

const route = useRoute()
const router = useRouter()
const toast = useToast()
const config = useRuntimeConfig()
const queryClient = useQueryClient()
const formId = useId()

const { data: summary, isPending: summaryPending, error: summaryError, refetch: reloadSummary } =
    treeApiFactory.queries.useDashboardSummary()
const activeTreeId = computed(() => summary.value?.tree?.id)
const hasTree = computed(() => !!activeTreeId.value)
const canManage = computed(() => hasTree.value && summary.value?.tree?.role === 'owner')
const { data: people } = treeApiFactory.queries.usePeople(hasTree)
const { data: response, isPending: memoriesPending, error: memoriesError, refetch: reloadMemories } = useQuery({
    queryKey: computed(() => ['memories', activeTreeId.value] as const),
    enabled: computed(() => import.meta.client && hasTree.value),
    queryFn: ({ queryKey: [, treeId], signal }) => $fetch<MemoryItem[]>('/api/memories', { query: { treeId }, signal }),
    retry: false,
})
const memories = computed(() => response.value ?? [])
const isLoading = computed(() => summaryPending.value || (hasTree.value && memoriesPending.value))
const loadError = computed(() => {
    if (memoriesError.value) return 'We couldn’t load your memories.'
    if (summaryError.value && (summaryError.value as { status?: number }).status !== 404)
        return 'We couldn’t load your family tree.'
    return ''
})
const viewMode = ref<'grid' | 'timeline'>('grid')

const searchQuery = ref('')
const selectedPersonFilter = ref<string | undefined>(
    typeof route.query.personId === 'string' ? route.query.personId : undefined
)

const modalOpen = ref(false)
const editingId = ref<string | null>(null)
const isSaving = ref(false)
const deletingId = ref<string | null>(null)
const formError = ref('')

const selectedPersonIds = ref<string[]>([])
const mediaFields = [
    { name: 'PhotoFile', label: 'Photo', icon: 'i-lucide-image', accept: 'image/jpeg,image/png,image/webp,image/gif' },
    { name: 'VideoFile', label: 'Video', icon: 'i-lucide-video', accept: 'video/mp4,video/webm,video/quicktime' },
    { name: 'AudioFile', label: 'Audio', icon: 'i-lucide-music', accept: 'audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm' },
] as const
type AttachmentName = typeof mediaFields[number]['name']
const attachments = ref<Partial<Record<AttachmentName, File>>>({})

const emptyForm = () => ({
    title: '',
    year: '',
    location: '',
    personId: (typeof route.query.personId === 'string' ? route.query.personId : undefined) as string | undefined,
    story: '',
})

const form = ref(emptyForm())

const personSelectItems = computed(() =>
    (people.value ?? []).map((p) => ({
        label: `${p.firstName} ${p.lastName}`.trim(),
        value: p.id,
    }))
)

const personFilterItems = computed(() => [
    { label: 'All family members', value: undefined },
    ...personSelectItems.value,
])

function getMemoryTags(memory: MemoryItem): string[] {
    if (memory.taggedPeople?.length) {
        return memory.taggedPeople.map((p) => p.name)
    }
    return memory.personName ? [memory.personName] : []
}

function resolveMediaUrl(url?: string | null): string {
    if (!url) return ''
    if (url.startsWith('http://') || url.startsWith('https://')) return url
    const apiBase = (config.public as { apiBase?: string })?.apiBase ?? ''
    return apiBase ? `${apiBase.replace(/\/$/, '')}${url}` : url
}

function buildShareText(memory: MemoryItem): string {
    const tags = getMemoryTags(memory).join(', ')
    const meta = [memory.year, memory.location, tags ? `With ${tags}` : null]
        .filter(Boolean)
        .join(' • ')

    return [`Memory: ${memory.title}`, meta || null, memory.story || null]
        .filter(Boolean)
        .join('\n\n')
}

function getWhatsAppShareUrl(memory: MemoryItem): string {
    return `https://wa.me/?text=${encodeURIComponent(buildShareText(memory))}`
}

function getEmailShareUrl(memory: MemoryItem): string {
    const subject = `Family Memory: ${memory.title}`
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildShareText(memory))}`
}

const filteredMemories = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return memories.value.filter((m) => {
        if (selectedPersonFilter.value) {
            const matchesPrimary = m.personId === selectedPersonFilter.value
            const matchesTagged = m.taggedPersonIds?.includes(selectedPersonFilter.value) ?? false
            if (!matchesPrimary && !matchesTagged) return false
        }
        if (!q) return true
        return (
            m.title.toLowerCase().includes(q) ||
            (m.story ?? '').toLowerCase().includes(q) ||
            (m.location ?? '').toLowerCase().includes(q) ||
            getMemoryTags(m).join(' ').toLowerCase().includes(q)
        )
    })
})

const displayedMemories = computed(() => {
    if (viewMode.value !== 'timeline') return filteredMemories.value
    return [...filteredMemories.value].sort((a, b) => {
        const yearA = a.year ?? Number.MAX_SAFE_INTEGER
        const yearB = b.year ?? Number.MAX_SAFE_INTEGER
        if (yearA !== yearB) return yearA - yearB
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
})

function selectFile(name: AttachmentName, event: Event) {
    const input = event.target as HTMLInputElement
    attachments.value[name] = input.files?.[0]
}

function resetMediaInputs() {
    selectedPersonIds.value = []
    attachments.value = {}
}

function clearFilters(): void {
    searchQuery.value = ''
    selectedPersonFilter.value = undefined
    if (route.query.personId) {
        router.replace({ query: {} })
    }
}

function openCreateModal(): void {
    if (!canManage.value) return
    editingId.value = null
    form.value = emptyForm()
    resetMediaInputs()
    if (selectedPersonFilter.value) {
        form.value.personId = selectedPersonFilter.value
    }
    formError.value = ''
    modalOpen.value = true
}

function openEditModal(memory: MemoryItem): void {
    if (!canManage.value) return
    editingId.value = memory.id
    resetMediaInputs()
    form.value = {
        title: memory.title,
        year: memory.year != null ? String(memory.year) : '',
        location: memory.location ?? '',
        personId: memory.personId ?? undefined,
        story: memory.story ?? '',
    }
    selectedPersonIds.value = memory.taggedPersonIds?.filter(id => id !== memory.personId) ?? []
    formError.value = ''
    modalOpen.value = true
}

function loadData() {
    if (hasTree.value) void reloadMemories()
    else void reloadSummary()
}

function updateArchive(treeId: string, change: (items: MemoryItem[]) => MemoryItem[]) {
    queryClient.setQueryData<MemoryItem[]>(['memories', treeId], items => change(items ?? []))
    void queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
    void queryClient.invalidateQueries({ queryKey: ['activity', treeId] })
}

async function saveMemory(): Promise<void> {
    const treeId = activeTreeId.value
    if (!treeId || !canManage.value || isSaving.value || !form.value.title.trim()) return
    if (Object.values(attachments.value).some(file => file && file.size > 25 * 1024 * 1024)) {
        formError.value = 'Each attachment must be 25 MB or smaller.'
        return
    }

    isSaving.value = true
    formError.value = ''

    const mergedPersonIds = Array.from(
        new Set([
            ...(form.value.personId ? [form.value.personId] : []),
            ...selectedPersonIds.value,
        ])
    )

    try {
        if (editingId.value) {
            const payload = {
                title: form.value.title.trim(),
                year: form.value.year ? Number(form.value.year) : null,
                location: form.value.location.trim() || null,
                personId: form.value.personId || mergedPersonIds[0] || null,
                personIds: mergedPersonIds,
                story: form.value.story.trim() || null,
                treeId,
            }

            const updated = await $fetch<MemoryItem>(`/api/memories/${editingId.value}`, {
                method: 'PUT',
                credentials: 'include',
                body: payload,
            })
            updateArchive(treeId, items => items.map(m => m.id === updated.id ? updated : m))
            toast.add({ title: 'Memory updated', color: 'success' })
        } else {
            const formData = new FormData()
            formData.append('TreeId', treeId)
            formData.append('Title', form.value.title.trim())
            if (form.value.year) formData.append('Year', String(Number(form.value.year)))
            if (form.value.location.trim()) formData.append('Location', form.value.location.trim())
            if (form.value.story.trim()) formData.append('Story', form.value.story.trim())

            const primaryPersonId = form.value.personId || mergedPersonIds[0] || ''
            if (primaryPersonId) formData.append('PersonId', primaryPersonId)

            for (const id of mergedPersonIds) {
                formData.append('PersonIds', id)
            }

            for (const field of mediaFields) {
                const file = attachments.value[field.name]
                if (file) formData.append(field.name, file)
            }

            const created = await $fetch<MemoryItem>('/api/memories', {
                method: 'POST',
                credentials: 'include',
                body: formData,
            })
            updateArchive(treeId, items => [created, ...items])
            resetMediaInputs()
            toast.add({ title: 'Memory saved', color: 'success' })
        }
        modalOpen.value = false
    } catch (err: any) {
        formError.value = err?.data?.message ?? err?.message ?? 'Could not save memory.'
    } finally {
        isSaving.value = false
    }
}

async function removeMemory(id: string): Promise<void> {
    const treeId = activeTreeId.value
    if (!treeId || !canManage.value || deletingId.value) return
    deletingId.value = id
    try {
        await $fetch(`/api/memories/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        })
        updateArchive(treeId, items => items.filter(memory => memory.id !== id))
        toast.add({ title: 'Memory deleted', color: 'success' })
    } catch (err: any) {
        toast.add({
            title: 'Could not delete memory',
            description: err?.data?.message ?? err?.message ?? 'Please try again.',
            color: 'error',
        })
    } finally {
        deletingId.value = null
    }
}

function formatDate(iso: string): string {
    if (!iso) return ''
    return new Date(iso).toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
}

watch(
    () => route.query.personId,
    (val) => {
        selectedPersonFilter.value = typeof val === 'string' ? val : undefined
    }
)

async function downloadMediaFile(memory: MemoryItem): Promise<void> {
    const mediaUrl = resolveMediaUrl(memory.videoUrl || memory.photoUrl || memory.audioUrl)
    if (!mediaUrl) return

    const res = await fetch(mediaUrl, { credentials: 'include' })
    const blob = await res.blob()
    const ext = mediaUrl.split('.').pop()?.split('?')[0] || 'mp4'
    const safeTitle = (memory.title || 'memory').replace(/[^\w\-]+/g, '_')

    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = `${safeTitle}.${ext}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(objectUrl)
}

async function copyMediaLink(memory: MemoryItem): Promise<void> {
    const mediaUrl = resolveMediaUrl(memory.videoUrl || memory.photoUrl || memory.audioUrl)
    if (!mediaUrl || !navigator.clipboard) return

    await navigator.clipboard.writeText(mediaUrl)
    toast.add({ title: 'Media link copied', color: 'success' })
}
async function shareMediaFile(memory: MemoryItem): Promise<void> {
    const mediaUrl = resolveMediaUrl(memory.videoUrl || memory.photoUrl || memory.audioUrl)
    if (!mediaUrl || !navigator.share) return

    const res = await fetch(mediaUrl, { credentials: 'include' })
    const blob = await res.blob()
    const ext = mediaUrl.split('.').pop()?.split('?')[0] || 'mp4'
    const file = new File([blob], `${memory.title || 'memory'}.${ext}`, { type: blob.type })

    if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
            title: memory.title,
            text: buildShareText(memory),
            files: [file],
        })
    }
}
</script>

<style scoped>
.memory-attachment {
    display: flex;
    align-items: center;
    gap: .55rem;
    min-width: 0;
    padding: .6rem .7rem;
    border: 1px solid var(--portal-border);
    border-radius: .65rem;
    background: var(--portal-hover);
    color: var(--portal-muted);
    cursor: pointer;
}
.memory-attachment:hover { border-color: var(--portal-accent); }
.memory-attachment:focus-within { outline: 2px solid var(--portal-accent); outline-offset: 2px; }
.memory-attachment strong { color: var(--portal-ink); font-size: .83rem; }
</style>
