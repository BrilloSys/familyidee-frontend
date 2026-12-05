<template>
    <div class="min-h-screen bg-[#FFFCF6] text-[#1F1A14] p-6 md:p-8">
        <div class="max-w-6xl mx-auto space-y-6">
            <!-- Header -->
            <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#E2D7BD] pb-5">
                <div>
                    <p class="text-[11px] uppercase tracking-wider text-[#6B5D43]">Family Archive</p>
                    <h1 class="text-2xl md:text-3xl font-bold text-[#1F1A14]">Memories</h1>
                    <p class="text-sm text-[#6B5D43] mt-0.5">
                        Moments, milestones, and stories tied to your family tree.
                    </p>
                </div>

                <div class="flex flex-wrap items-center gap-2.5">
                    <div class="inline-flex rounded-lg border border-[#E2D7BD] bg-[#F5EEDF] p-0.5 text-xs">
                        <button
                            type="button"
                            class="px-3 py-1.5 rounded-md font-medium cursor-pointer transition"
                            :class="viewMode === 'grid' ? 'bg-[#FFFCF6] text-[#1F1A14] shadow-xs' : 'text-[#6B5D43]'"
                            @click="viewMode = 'grid'"
                        >
                            Grid
                        </button>
                        <button
                            type="button"
                            class="px-3 py-1.5 rounded-md font-medium cursor-pointer transition"
                            :class="viewMode === 'timeline' ? 'bg-[#FFFCF6] text-[#1F1A14] shadow-xs' : 'text-[#6B5D43]'"
                            @click="viewMode = 'timeline'"
                        >
                            Timeline
                        </button>
                    </div>

                    <UButton
                        to="/dashboard"
                        variant="outline"
                        color="neutral"
                        class="border-[#E2D7BD] text-[#1F1A14] hover:bg-[#EAE0C6] cursor-pointer"
                    >
                        Back to Tree
                    </UButton>
                    <UButton
                        class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                        @click="openCreateModal"
                    >
                        + New Memory
                    </UButton>
                </div>
            </div>

            <!-- Filter Bar -->
            <div class="bg-[#F5EEDF] border border-[#E2D7BD] rounded-lg p-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div class="flex flex-col sm:flex-row gap-3 flex-1">
                    <UInput
                        v-model="searchQuery"
                        icon="i-lucide-search"
                        placeholder="Search title, story, or place..."
                        class="sm:max-w-xs w-full bg-[#FFFCF6]"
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

                <div class="flex items-center justify-between sm:justify-end gap-3 text-xs text-[#6B5D43]">
                    <span>{{ displayedMemories.length }} {{ displayedMemories.length === 1 ? 'memory' : 'memories' }}</span>
                    <button
                        v-if="searchQuery || selectedPersonFilter"
                        type="button"
                        class="text-[#B8431A] font-medium hover:underline cursor-pointer"
                        @click="clearFilters"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            <!-- Loading / Error / Empty States -->
            <div v-if="isLoading" class="py-12 text-center text-sm text-[#6B5D43]">
                Loading memories…
            </div>

            <div v-else-if="loadError" class="bg-[#F5EEDF] border border-[#E2D7BD] rounded-lg p-6 text-center space-y-3">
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

            <div v-else-if="displayedMemories.length === 0" class="bg-[#F5EEDF]/60 border border-[#E2D7BD] rounded-lg p-10 text-center space-y-3">
                <p class="text-base font-semibold text-[#1F1A14]">No memories found</p>
                <p class="text-sm text-[#9B8B6A] max-w-md mx-auto">
                    Capture a naming ceremony, a family trip, or a story someone always told.
                </p>
                <UButton
                    class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                    @click="openCreateModal"
                >
                    Add your first memory
                </UButton>
            </div>

            <!-- Timeline View -->
            <div v-else-if="viewMode === 'timeline'" class="relative pl-6 border-l-2 border-[#E2D7BD] space-y-6">
                <article
                    v-for="memory in displayedMemories"
                    :key="memory.id"
                    class="relative bg-[#F5EEDF] border border-[#E2D7BD] rounded-lg p-5 space-y-3"
                >
                    <span class="absolute -left-[31px] top-6 h-3.5 w-3.5 rounded-full bg-[#B8431A] ring-4 ring-[#FFFCF6]" />

                    <div class="flex flex-wrap items-start justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-0.5 rounded text-xs font-bold bg-[#FFFCF6] border border-[#E2D7BD] text-[#8A2E0F]">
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

                        <div class="flex items-center gap-1 shrink-0">
                            <UButton
                                icon="i-lucide-pencil"
                                size="xs"
                                color="neutral"
                                variant="ghost"
                                class="text-[#6B5D43] hover:text-[#1F1A14] cursor-pointer"
                                @click="openEditModal(memory)"
                            />
                            <UButton
                                icon="i-lucide-trash-2"
                                size="xs"
                                color="neutral"
                                variant="ghost"
                                :loading="deletingId === memory.id"
                                class="text-[#6B5D43] hover:text-red-600 cursor-pointer"
                                @click="removeMemory(memory.id)"
                            />
                        </div>
                    </div>

                    <h2 class="text-lg font-bold text-[#D38362]">{{ memory.title }}</h2>
                    <p v-if="memory.location" class="text-xs text-[#8A2E0F]">{{ memory.location }}</p>
                    <p v-if="memory.story" class="text-sm text-[#1F1A14]/90 whitespace-pre-line leading-relaxed">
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

                    <div class="pt-3 border-t border-[#E2D7BD]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
                        <span>Added {{ formatDate(memory.createdAt) }}</span>
                        <div class="flex items-center gap-3">
                            <a
                                :href="getWhatsAppShareUrl(memory)"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
                            >
                                WhatsApp
                            </a>
                            <a
                                :href="getEmailShareUrl(memory)"
                                class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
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
                    class="bg-[#F5EEDF] border border-[#E2D7BD] rounded-lg p-5 flex flex-col justify-between gap-4"
                >
                    <div class="space-y-2.5">
                        <div class="flex items-start justify-between gap-3">
                            <div class="flex flex-wrap items-center gap-2">
                                <span class="px-2.5 py-0.5 rounded text-xs font-medium bg-[#FFFCF6] border border-[#E2D7BD] text-[#6B5D43]">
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

                            <div class="flex items-center gap-1 shrink-0">
                                <UButton
                                    icon="i-lucide-pencil"
                                    size="xs"
                                    color="neutral"
                                    variant="ghost"
                                    class="text-[#6B5D43] hover:text-[#1F1A14] cursor-pointer"
                                    @click="openEditModal(memory)"
                                />
                                <UButton
                                    icon="i-lucide-trash-2"
                                    size="xs"
                                    color="neutral"
                                    variant="ghost"
                                    :loading="deletingId === memory.id"
                                    class="text-[#6B5D43] hover:text-red-600 cursor-pointer"
                                    @click="removeMemory(memory.id)"
                                />
                            </div>
                        </div>

                        <h2 class="text-lg font-bold text-[#D38362]">{{ memory.title }}</h2>

                        <p v-if="memory.location" class="text-xs text-[#8A2E0F]">
                            {{ memory.location }}
                        </p>

                        <p v-if="memory.story" class="text-sm text-[#1F1A14]/90 whitespace-pre-line leading-relaxed">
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

    <div class="pt-3 border-t border-[#E2D7BD]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
    <span>Added {{ formatDate(memory.createdAt) }}</span>
    <div class="flex flex-wrap items-center gap-3">
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium cursor-pointer"
            @click="shareMediaFile(memory)"
        >
            Share File
        </button>
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium cursor-pointer"
            @click="downloadMediaFile(memory)"
        >
            Download
        </button>
        <a
            :href="getWhatsAppShareUrl(memory)"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
        >
            WhatsApp
        </a>
        <a
            :href="getEmailShareUrl(memory)"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
        >
            Email
        </a>
        <NuxtLink
            v-if="memory.personId"
            :to="`/memories?personId=${memory.personId}`"
            class="text-[#B8431A] hover:underline"
        >
            More for {{ memory.personName }}
        </NuxtLink>
    </div>
</div>
    <!-- <div class="flex flex-wrap items-center gap-3">
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium cursor-pointer"
            @click="shareMediaFile(memory)"
        >
            Share File
        </button>
        <button
            v-if="memory.videoUrl || memory.photoUrl || memory.audioUrl"
            type="button"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium cursor-pointer"
            @click="copyMediaLink(memory)"
        >
            Copy Link
        </button>
        <a
            :href="getWhatsAppShareUrl(memory)"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
        >
            WhatsApp
        </a>
        <a
            :href="getEmailShareUrl(memory)"
            class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
        >
            Email
        </a>
        <NuxtLink
            v-if="memory.personId"
            :to="`/memories?personId=${memory.personId}`"
            class="text-[#B8431A] hover:underline"
        >
            More for {{ memory.personName }}
        </NuxtLink>
    </div>
</div> -->

                    <!-- <div class="pt-3 border-t border-[#E2D7BD]/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9B8B6A]">
                        <span>Added {{ formatDate(memory.createdAt) }}</span>
                        <div class="flex items-center gap-3">
                            <a
                                :href="getWhatsAppShareUrl(memory)"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
                            >
                                WhatsApp
                            </a>
                            <a
                                :href="getEmailShareUrl(memory)"
                                class="text-[#1F1A14] hover:text-[#B8431A] font-medium"
                            >
                                Email
                            </a>
                            <NuxtLink
                                v-if="memory.personId"
                                :to="`/memories?personId=${memory.personId}`"
                                class="text-[#B8431A] hover:underline"
                            >
                                More for {{ memory.personName }}
                            </NuxtLink>
                        </div>
                    </div> -->
                </article>
            </div>
        </div>

        <!-- Create / Edit Modal -->
        <UModal v-model:open="modalOpen">
            <template #content>
                <div class="bg-[#FFFCF6] text-[#1F1A14] border border-[#E2D7BD] rounded-lg p-6 space-y-4 max-h-[88vh] overflow-y-auto">
                    <div class="flex items-center justify-between border-b border-[#E2D7BD] pb-3">
                        <h3 class="text-lg font-bold text-[#1F1A14]">
                            {{ editingId ? 'Edit memory' : 'Add a memory' }}
                        </h3>
                        <UButton
                            color="neutral"
                            variant="ghost"
                            icon="i-heroicons-x-mark"
                            class="cursor-pointer"
                            @click="modalOpen = false"
                        />
                    </div>

                    <form class="space-y-4" @submit.prevent="saveMemory">
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Title *</label>
                            <UInput
                                v-model="form.title"
                                required
                                placeholder="e.g. Naming ceremony in Soweto"
                                class="w-full"
                            />
                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Year</label>
                                <UInput
                                    v-model="form.year"
                                    type="number"
                                    placeholder="1985"
                                    class="w-full"
                                />
                            </div>
                            <div>
                                <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Location</label>
                                <UInput
                                    v-model="form.location"
                                    placeholder="Johannesburg"
                                    class="w-full"
                                />
                            </div>
                        </div>

                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Primary family member</label>
                            <USelect
                                v-model="form.personId"
                                :items="personSelectItems"
                                value-key="value"
                                label-key="label"
                                placeholder="Optional — link to someone"
                                class="w-full"
                            />
                        </div>

                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Tag additional family members</label>
                            <select
                                v-model="selectedPersonIds"
                                multiple
                                class="w-full bg-[#FFFCF6] border border-[#E2D7BD] rounded-md px-2.5 py-2 text-xs text-[#1F1A14]"
                            >
                                <option v-for="person in people" :key="person.id" :value="person.id">
                                    {{ `${person.firstName} ${person.lastName}`.trim() }}
                                </option>
                            </select>
                        </div>

                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Story</label>
                            <UTextarea
                                v-model="form.story"
                                :rows="4"
                                placeholder="Write down the memory, context, or quote..."
                                class="w-full"
                            />
                        </div>

                        <div v-if="!editingId" class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                            <label class="border border-[#E2D7BD] bg-[#F5EEDF]/60 rounded p-2.5 cursor-pointer">
                                <span class="block font-semibold text-[#1F1A14] mb-1">Photo</span>
                                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" @change="onPhotoChange" />
                            </label>

                            <label class="border border-[#E2D7BD] bg-[#F5EEDF]/60 rounded p-2.5 cursor-pointer">
                                <span class="block font-semibold text-[#1F1A14] mb-1">Video</span>
                                <input type="file" accept="video/mp4,video/webm,video/quicktime" @change="onVideoChange" />
                            </label>

                            <label class="border border-[#E2D7BD] bg-[#F5EEDF]/60 rounded p-2.5 cursor-pointer">
                                <span class="block font-semibold text-[#1F1A14] mb-1">Audio</span>
                                <input type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/webm" @change="onAudioChange" />
                            </label>
                        </div>

                        <p v-if="formError" class="text-xs text-red-600">{{ formError }}</p>

                        <div class="flex justify-end gap-2 pt-2">
                            <UButton
                                type="button"
                                variant="ghost"
                                class="text-[#6B5D43] cursor-pointer"
                                :disabled="isSaving"
                                @click="modalOpen = false"
                            >
                                Cancel
                            </UButton>
                            <UButton
                                type="submit"
                                :loading="isSaving"
                                class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                            >
                                {{ editingId ? 'Save changes' : 'Save memory' }}
                            </UButton>
                        </div>
                    </form>
                </div>
            </template>
        </UModal>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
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

interface PersonOption {
    id: string
    firstName: string
    lastName: string
}

const route = useRoute()
const router = useRouter()
const toast = useToast()
const config = useRuntimeConfig()

const { data: summary } = treeApiFactory.queries.useDashboardSummary()
const activeTreeId = computed<string | null>(() => summary.value?.tree?.id ?? null)

const memories = ref<MemoryItem[]>([])
const people = ref<PersonOption[]>([])
const isLoading = ref(false)
const loadError = ref('')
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
const photoFile = ref<File | null>(null)
const videoFile = ref<File | null>(null)
const audioFile = ref<File | null>(null)

const emptyForm = () => ({
    title: '',
    year: '',
    location: '',
    personId: (typeof route.query.personId === 'string' ? route.query.personId : undefined) as string | undefined,
    story: '',
})

const form = ref(emptyForm())

const personSelectItems = computed(() =>
    people.value.map((p) => ({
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

function onPhotoChange(e: Event): void {
    const input = e.target as HTMLInputElement
    photoFile.value = input.files?.[0] ?? null
}

function onVideoChange(e: Event): void {
    const input = e.target as HTMLInputElement
    videoFile.value = input.files?.[0] ?? null
}

function onAudioChange(e: Event): void {
    const input = e.target as HTMLInputElement
    audioFile.value = input.files?.[0] ?? null
}

function resetMediaInputs(): void {
    selectedPersonIds.value = []
    photoFile.value = null
    videoFile.value = null
    audioFile.value = null
}

function clearFilters(): void {
    searchQuery.value = ''
    selectedPersonFilter.value = undefined
    if (route.query.personId) {
        router.replace({ query: {} })
    }
}

function openCreateModal(): void {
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
    editingId.value = memory.id
    resetMediaInputs()
    form.value = {
        title: memory.title,
        year: memory.year != null ? String(memory.year) : '',
        location: memory.location ?? '',
        personId: memory.personId ?? undefined,
        story: memory.story ?? '',
    }
    selectedPersonIds.value = memory.taggedPersonIds ? [...memory.taggedPersonIds] : []
    formError.value = ''
    modalOpen.value = true
}

async function loadMemories(): Promise<void> {
    if (!activeTreeId.value) {
        memories.value = []
        return
    }

    const res = await $fetch<MemoryItem[]>('/api/memories', {
        query: { treeId: activeTreeId.value },
        credentials: 'include',
    })
    memories.value = Array.isArray(res) ? res : []
}

async function loadPeople(): Promise<void> {
    try {
        const res = await $fetch<PersonOption[]>('/api/tree/people', {
            credentials: 'include',
        })
        people.value = Array.isArray(res) ? res : []
    } catch {
        people.value = []
    }
}

async function loadData(): Promise<void> {
    isLoading.value = true
    loadError.value = ''
    try {
        await Promise.all([loadMemories(), loadPeople()])
    } catch (err: any) {
        loadError.value = err?.data?.message ?? err?.message ?? 'Could not load memories.'
    } finally {
        isLoading.value = false
    }
}

async function saveMemory(): Promise<void> {
    if (!form.value.title.trim()) return
    if (!activeTreeId.value) {
        formError.value = 'No active family tree found for your account.'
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
                treeId: activeTreeId.value,
            }

            const updated = await $fetch<MemoryItem>(`/api/memories/${editingId.value}`, {
                method: 'PUT',
                credentials: 'include',
                body: payload,
            })
            memories.value = memories.value.map((m) => (m.id === updated.id ? updated : m))
            toast.add({ title: 'Memory updated', color: 'success' })
        } else {
            const formData = new FormData()
            formData.append('Title', form.value.title.trim())
            if (form.value.year) formData.append('Year', String(Number(form.value.year)))
            if (form.value.location.trim()) formData.append('Location', form.value.location.trim())
            if (form.value.story.trim()) formData.append('Story', form.value.story.trim())

            const primaryPersonId = form.value.personId || mergedPersonIds[0] || ''
            if (primaryPersonId) formData.append('PersonId', primaryPersonId)

            for (const id of mergedPersonIds) {
                formData.append('PersonIds', id)
            }

            if (photoFile.value) formData.append('PhotoFile', photoFile.value)
            if (videoFile.value) formData.append('VideoFile', videoFile.value)
            if (audioFile.value) formData.append('AudioFile', audioFile.value)

            const created = await $fetch<MemoryItem>('/api/memories', {
                method: 'POST',
                credentials: 'include',
                body: formData,
            })
            memories.value.unshift(created)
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
    deletingId.value = id
    try {
        await $fetch(`/api/memories/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        })
        memories.value = memories.value.filter((m) => m.id !== id)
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

watch(
    activeTreeId,
    (id) => {
        if (id) loadMemories()
    },
    { immediate: true }
)

onMounted(() => {
    loadPeople()
    if (activeTreeId.value) {
        loadData()
    }
})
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