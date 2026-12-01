,,,,,,,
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

                <div class="flex items-center gap-3">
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
                    <span>{{ filteredMemories.length }} {{ filteredMemories.length === 1 ? 'memory' : 'memories' }}</span>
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

            <div v-else-if="filteredMemories.length === 0" class="bg-[#F5EEDF]/60 border border-[#E2D7BD] rounded-lg p-10 text-center space-y-3">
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

            <!-- Memories Grid -->
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <article
                    v-for="memory in filteredMemories"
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
                                    v-if="memory.personName"
                                    :ui="{ base: 'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-0.5 text-xs' }"
                                >
                                    {{ memory.personName }}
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
                    </div>

                    <div class="pt-3 border-t border-[#E2D7BD]/80 flex items-center justify-between text-[11px] text-[#9B8B6A]">
                        <span>Added {{ formatDate(memory.createdAt) }}</span>
                        <NuxtLink
                            v-if="memory.personId"
                            :to="`/memories?personId=${memory.personId}`"
                            class="text-[#B8431A] hover:underline"
                        >
                            More for {{ memory.personName }}
                        </NuxtLink>
                    </div>
                </article>
            </div>
        </div>

        <!-- Create / Edit Modal -->
        <UModal v-model:open="modalOpen">
            <template #content>
                <div class="bg-[#FFFCF6] text-[#1F1A14] border border-[#E2D7BD] rounded-lg p-6 space-y-4">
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
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Tagged family member</label>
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
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Story</label>
                            <UTextarea
                                v-model="form.story"
                                :rows="4"
                                placeholder="Write down the memory, context, or quote..."
                                class="w-full"
                            />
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
import { useRoute, useRouter, useToast } from '#imports'

// Uncomment below if your side nav lives inside a named layout (e.g. 'dashboard'):
// definePageMeta({
//     layout: 'dashboard',
// })

interface MemoryItem {
    id: string
    title: string
    story?: string | null
    location?: string | null
    year?: number | null
    personId?: string | null
    personName?: string | null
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

const memories = ref<MemoryItem[]>([])
const people = ref<PersonOption[]>([])
const isLoading = ref(false)
const loadError = ref('')

const searchQuery = ref('')
const selectedPersonFilter = ref<string | undefined>(
    typeof route.query.personId === 'string' ? route.query.personId : undefined
)

const modalOpen = ref(false)
const editingId = ref<string | null>(null)
const isSaving = ref(false)
const deletingId = ref<string | null>(null)
const formError = ref('')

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

const filteredMemories = computed(() => {
    const q = searchQuery.value.trim().toLowerCase()
    return memories.value.filter((m) => {
        if (selectedPersonFilter.value && m.personId !== selectedPersonFilter.value) {
            return false
        }
        if (!q) return true
        return (
            m.title.toLowerCase().includes(q) ||
            (m.story ?? '').toLowerCase().includes(q) ||
            (m.location ?? '').toLowerCase().includes(q) ||
            (m.personName ?? '').toLowerCase().includes(q)
        )
    })
})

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
    if (selectedPersonFilter.value) {
        form.value.personId = selectedPersonFilter.value
    }
    formError.value = ''
    modalOpen.value = true
}

function openEditModal(memory: MemoryItem): void {
    editingId.value = memory.id
    form.value = {
        title: memory.title,
        year: memory.year != null ? String(memory.year) : '',
        location: memory.location ?? '',
        personId: memory.personId ?? undefined,
        story: memory.story ?? '',
    }
    formError.value = ''
    modalOpen.value = true
}

async function loadMemories(): Promise<void> {
    const res = await $fetch<MemoryItem[]>('/api/memories', {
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
    isSaving.value = true
    formError.value = ''

    const payload = {
        title: form.value.title.trim(),
        year: form.value.year ? Number(form.value.year) : null,
        location: form.value.location.trim() || null,
        personId: form.value.personId || null,
        story: form.value.story.trim() || null,
    }

    try {
        if (editingId.value) {
            const updated = await $fetch<MemoryItem>(`/api/memories/${editingId.value}`, {
                method: 'PUT',
                credentials: 'include',
                body: payload,
            })
            memories.value = memories.value.map((m) => (m.id === updated.id ? updated : m))
            toast.add({ title: 'Memory updated', color: 'success' })
        } else {
            const created = await $fetch<MemoryItem>('/api/memories', {
                method: 'POST',
                credentials: 'include',
                body: payload,
            })
            memories.value.unshift(created)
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

onMounted(() => {
    loadData()
})
</script>