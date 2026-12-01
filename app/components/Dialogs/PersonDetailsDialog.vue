<!-- <template>
    <UDrawer v-model:open="open" direction="right" :handle="false">
      <template #content>
        <div class="h-full overflow-y-auto flex flex-col p-0 bg-[#FFFCF6] dark:bg-gray-900 border-l border-l-[#E2D7BD] w-[30vw] min-w-[22rem]">
            <div class="flex justify-between items-center p-5">
                <UBadge
                    :ui="{base:'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-1'}"
                >
                    <span class="mr-2 text-xl">·</span> {{ person?.relationLabel ?? 'Family member' }}
                </UBadge>

                <div class="flex justify-end items-end gap-x-3">
                    <UButton
                        icon="i-lucide-share-2"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                    />

                    <UButton
                        v-if="person && !editing"
                        icon="i-lucide-pencil"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                        class="cursor-pointer"
                        @click="startEdit"
                    />

                    <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark" @click="open = false" class="pl-4 cursor-pointer"/>
                </div>
            </div>

            <USeparator />

            <div v-if="isPending" class="p-5 text-sm text-[#6B5D43]">Loading…</div>
            <div v-else-if="isError || !person" class="p-5 text-sm text-red-600">
                We couldn't load this person. Please try again.
            </div>

            <!-- View mode 
            <div v-else-if="!editing" class="p-5">
                <div class="flex justify-start items-center gap-x-5">
                    <UAvatar
                        :alt="fullName"
                        class="w-24 h-24"
                        :ui="{ root: 'bg-[#F5DCC9]', fallback: 'text-[#8A2E0F] text-2xl font-semibold' }"
                    />

                    <div>
                        <h3 class="text-2xl text-[#D38362] font-bold">{{ fullName }}</h3>
                        <span class="text-[#6B5D43] font-thin text-sm">{{ lifeLine }}</span>
                    </div>
                </div>

                <!-- Totem display card 
                <div class="bg-[#F5EEDF] my-5 px-4 py-3 flex justify-between items-center gap-x-3">
                    <div class="flex items-center gap-x-4">
                        <Bird :size="28" class="text-[#6B5D43] shrink-0"/>

                        <div v-if="currentTotemDisplay">
                            <p class="font-bold text-[#1F1A14]">
                                {{ currentTotemDisplay.title }}
                            </p>
                            <p class="text-sm -mt-0.5 font-thin text-[#6B5D43]">
                                {{ currentTotemDisplay.subtitle }}
                            </p>
                        </div>
                        <div v-else>
                            <p class="font-bold text-[#1F1A14]">Totem not set yet</p>
                            <p class="text-sm -mt-0.5 font-thin text-[#6B5D43]">Add a totem in edit mode</p>
                        </div>
                    </div>

                    <UButton
                        v-if="!currentTotemDisplay"
                        size="xs"
                        variant="outline"
                        color="neutral"
                        class="rounded-full text-xs text-[#8A2E0F] border-[#C8B98F] cursor-pointer shrink-0"
                        @click="startEdit"
                    >
                        + Add totem
                    </UButton>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Generation</p>
                        <p class="text-xs text-[#1F1A14]">{{ generationLabel }}</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Status</p>
                        <p class="text-xs text-[#1F1A14]">{{ person.isLiving ? 'Living' : 'Deceased' }}</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Memories</p>
                        <p class="text-xs text-[#1F1A14]">
                            {{ personMemories.length ? `${personMemories.length} tagged` : 'None yet' }}
                        </p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Added</p>
                        <p class="text-xs text-[#1F1A14]">{{ addedLabel }}</p>
                    </div>
                </div>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">About</p>
                </div>

                <USeparator class="mb-5"/>

                <p v-if="person.biography" class="text-sm text-[#6B5D43] whitespace-pre-line">
                    {{ person.biography }}
                </p>
                <p v-else class="text-sm text-[#9B8B6A]">
                    No biography yet. Use the pencil to add one.
                </p>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">Memories</p>

                    <div class="flex items-center gap-x-1.5">
                        <UButton
                            type="button"
                            variant="ghost"
                            class="text-xs text-[#8A2E0F] hover:bg-[#F5EEDF] rounded-full px-2.5 py-1 cursor-pointer"
                            @click="showAddMemory = !showAddMemory"
                        >
                            {{ showAddMemory ? 'Close' : '+ Add memory' }}
                        </UButton>

                        <UButton
                            :to="person ? `/memories?personId=${person.id}` : '/memories'"
                            class="bg-transparent p-2 text-sm rounded-3xl px-2 hover:bg-white text-[#B8431A] flex justify-end items-center gap-x-2 cursor-pointer"
                        >
                            View All
                            <MoveRightIcon />
                        </UButton>
                    </div>
                </div>

                <USeparator class="mb-5"/>

                <!-- Inline Add Memory Form 
                <form
                    v-if="showAddMemory"
                    class="mb-4 p-3.5 rounded border border-[#E2D7BD] bg-[#F5EEDF]/60 space-y-2.5"
                    @submit.prevent="submitMemory"
                >
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Title *</label>
                        <UInput
                            v-model="memoryForm.title"
                            placeholder="e.g. Naming ceremony in Soweto"
                            required
                            class="w-full"
                        />
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Year</label>
                            <UInput
                                v-model="memoryForm.year"
                                type="number"
                                placeholder="1985"
                                class="w-full"
                            />
                        </div>
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Place</label>
                            <UInput
                                v-model="memoryForm.location"
                                placeholder="Soweto"
                                class="w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Story</label>
                        <UTextarea
                            v-model="memoryForm.story"
                            :rows="3"
                            placeholder="Write down the memory or detail..."
                            class="w-full"
                        />
                    </div>

                    <p v-if="memoryError" class="text-xs text-red-600">{{ memoryError }}</p>

                    <div class="flex justify-end gap-2">
                        <UButton
                            type="button"
                            size="xs"
                            variant="ghost"
                            class="text-[#6B5D43] cursor-pointer"
                            @click="showAddMemory = false"
                        >
                            Cancel
                        </UButton>
                        <UButton
                            type="submit"
                            size="xs"
                            :loading="isAddingMemory"
                            class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-full px-4 cursor-pointer"
                        >
                            Save memory
                        </UButton>
                    </div>
                </form>

                <!-- Tagged Memories List 
                <div v-if="personMemories.length" class="space-y-3">
                    <div
                        v-for="item in personMemories"
                        :key="item.id"
                        class="flex justify-start items-start gap-x-4"
                    >
                        <div class="border rounded border-[#E2D7BD] flex justify-center items-center w-20 h-10 shrink-0 text-xs text-[#6B5D43] bg-[#F5EEDF]">
                            {{ item.year ?? '—' }}
                        </div>

                        <div class="min-w-0 flex-1">
                            <p class="text-[#1F1A14] text-sm font-medium">{{ item.title }}</p>
                            <p v-if="item.location" class="text-[11px] text-[#8A2E0F]">{{ item.location }}</p>
                            <p v-if="item.story" class="text-xs text-[#6B5D43] mt-0.5 whitespace-pre-line">
                                {{ item.story }}
                            </p>
                        </div>
                    </div>
                </div>
                <p v-else class="text-sm text-[#9B8B6A]">No memories tagged yet.</p>
            </div>

            <!-- Edit mode 
            <form v-else class="p-5 space-y-4" @submit.prevent="save">
                <div class="flex justify-start items-center gap-x-5">
                    <UAvatar
                        :alt="fullName"
                        class="w-24 h-24"
                        :ui="{ root: 'bg-[#F5DCC9]', fallback: 'text-[#8A2E0F] text-2xl font-semibold' }"
                    />
                    <div>
                        <h3 class="text-2xl text-[#D38362] font-bold">Edit details</h3>
                        <span class="text-[#6B5D43] font-thin text-sm">{{ fullName }}</span>
                    </div>
                </div>

                <USeparator />

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">First name *</label>
                        <UInput v-model="form.firstName" required class="w-full" />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Last name *</label>
                        <UInput v-model="form.lastName" required class="w-full" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Gender</label>
                        <USelect
                            v-model="form.gender"
                            :items="['Male', 'Female', 'Other']"
                            placeholder="Select"
                            class="w-full"
                        />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Birth date</label>
                        <UInput v-model="form.birthDate" type="date" class="w-full" />
                    </div>
                </div>

                <!-- Totem picker / custom totem 
                <div class="border border-[#E2D7BD] rounded bg-[#F5EEDF]/60 p-3 space-y-2.5">
                    <div class="flex items-center justify-between">
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase">Totem</label>
                        <button
                            type="button"
                            class="text-[11px] font-semibold text-[#B8431A] hover:underline cursor-pointer"
                            @click="showNewTotemInput = !showNewTotemInput"
                        >
                            {{ showNewTotemInput ? 'Pick from list' : '+ New totem' }}
                        </button>
                    </div>

                    <div v-if="!showNewTotemInput">
                        <USelect
                            v-model="form.totemKey"
                            :items="totemSelectItems"
                            value-key="value"
                            label-key="label"
                            placeholder="Select a totem (optional)"
                            class="w-full"
                        />
                    </div>

                    <div v-else class="space-y-2">
                        <UInput
                            v-model="customTotemForm.vernac"
                            placeholder="Clan / Vernacular name (e.g. Mokoena / Ndlovu)"
                            class="w-full"
                        />
                        <div class="grid grid-cols-2 gap-2">
                            <UInput
                                v-model="customTotemForm.englishName"
                                placeholder="English name (optional)"
                                class="w-full"
                            />
                            <UInput
                                v-model="customTotemForm.meaning"
                                placeholder="Meaning (optional)"
                                class="w-full"
                            />
                        </div>
                        <div class="flex justify-end">
                            <UButton
                                type="button"
                                size="xs"
                                :loading="isCreatingTotem"
                                class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-full px-3 cursor-pointer"
                                @click="createCustomTotem"
                            >
                                Save totem
                            </UButton>
                        </div>
                    </div>
                </div>

                <UCheckbox v-model="form.isLiving" label="This person is living" />

                <div v-if="!form.isLiving">
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Date of death</label>
                    <UInput v-model="form.deathDate" type="date" class="w-full" />
                </div>

                <div>
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">About</label>
                    <UTextarea
                        v-model="form.biography"
                        :rows="5"
                        placeholder="Add a short biography or a note about this person"
                        class="w-full"
                    />
                </div>

                <p v-if="saveError" class="text-xs text-red-600">{{ saveError }}</p>

                <div class="flex justify-end gap-2 pt-2">
                    <UButton
                        type="button"
                        variant="ghost"
                        class="text-[#6B5D43] cursor-pointer"
                        :disabled="isSaving"
                        @click="editing = false"
                    >
                        Cancel
                    </UButton>
                    <UButton
                        type="submit"
                        :loading="isSaving"
                        class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                    >
                        Save changes
                    </UButton>
                </div>
            </form>
        </div>
      </template>
    </UDrawer>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toRef, watch } from 'vue';
import { Bird, MoveRightIcon } from 'lucide-vue-next';
import { treeApiFactory } from '~/features/dashboard/tree/api';
import { useToast } from '#imports';

type Gender = 'Male' | 'Female' | 'Other'

interface TotemOption {
    id?: string
    englishName: string
    vernac: string
    meaning?: string | null
    isCustom?: boolean
}

interface PersonMemoryItem {
    id: string
    title: string
    story?: string | null
    location?: string | null
    year?: number | null
    createdAt?: string
}

const open = defineModel<boolean>('open', {
    default: false
})

const props = defineProps<{
    personId: string | null
}>()

const toast = useToast()

const {
    data: person,
    isPending,
    isError,
} = treeApiFactory.queries.usePerson(toRef(props, 'personId'))

const { mutateAsync: updatePerson, isPending: isSaving } =
    treeApiFactory.mutations.useUpdatePerson()

const editing = ref(false)
const saveError = ref('')
const showNewTotemInput = ref(false)
const isCreatingTotem = ref(false)

const showAddMemory = ref(false)
const isAddingMemory = ref(false)
const memoryError = ref('')
const localMemories = ref<PersonMemoryItem[]>([])

const memoryForm = ref({
    title: '',
    year: '',
    location: '',
    story: '',
})

const fallbackTotems: TotemOption[] = [
    { englishName: 'Elephant', vernac: 'ndlovu', meaning: 'Memory, dignity.' },
    { englishName: 'Crocodile', vernac: 'ngwenya', meaning: 'Patience, endurance.' },
    { englishName: 'Lion', vernac: 'iBhubesi', meaning: 'Courage, leadership.' },
    { englishName: 'Eagle', vernac: 'uKhozi', meaning: 'Vision, clarity.' },
    { englishName: 'Leopard', vernac: 'iNgwe', meaning: 'Grace, resilience.' },
    { englishName: 'Buffalo', vernac: 'iNyathi', meaning: 'Strength, unity.' },
    { englishName: 'Rhino', vernac: 'uBhejane', meaning: 'Steadfastness, protection.' },
    { englishName: 'Antelope', vernac: 'iMpala', meaning: 'Agility, vigilance.' },
    { englishName: 'Tortoise', vernac: 'uFudu', meaning: 'Wisdom, longevity.' },
    { englishName: 'Hippo', vernac: 'iMvubu', meaning: 'Groundedness, family bond.' },
    { englishName: 'Zebra', vernac: 'iDube', meaning: 'Identity, harmony.' },
    { englishName: 'Crane', vernac: 'iNdwe', meaning: 'Honour, peace.' },
]

const totems = ref<TotemOption[]>([...fallbackTotems])

const customTotemForm = ref({
    vernac: '',
    englishName: '',
    meaning: '',
})

const fetchedMemories = ref<PersonMemoryItem[]>([])
const loadingMemories = ref(false)

// async function loadPersonMemories(targetPersonId: string | null): Promise<void> {
//     if (!targetPersonId) {
//         fetchedMemories.value = []
//         return
//     }
//     loadingMemories.value = true
//     try {
//         const res = await $fetch<any>('/api/memories', {
//             credentials: 'include',
//             query: { personId: targetPersonId },
//         })
//         const list = Array.isArray(res) ? res : (res?.items ?? res?.memories ?? [])
//         fetchedMemories.value = list
//     } catch {
//         // Fallback if backend filters by personId client-side or uses another shape
//         try {
//             const allRes = await $fetch<any>('/api/memories', {
//                 credentials: 'include',
//             })
//             const allList = Array.isArray(allRes)
//                 ? allRes
//                 : (allRes?.items ?? allRes?.memories ?? [])
//             fetchedMemories.value = allList.filter((m: any) => {
//                 if (m.personId === targetPersonId) return true
//                 if (Array.isArray(m.people)) {
//                     return m.people.some((p: any) => (p.id ?? p.personId) === targetPersonId)
//                 }
//                 if (Array.isArray(m.personIds)) {
//                     return m.personIds.includes(targetPersonId)
//                 }
//                 return false
//             })
//         } catch {
//             fetchedMemories.value = []
//         }
//     } finally {
//         loadingMemories.value = false
//     }
// }
const emptyForm = () => ({
    firstName: '',
    lastName: '',
    gender: undefined as Gender | undefined,
    birthDate: '',
    deathDate: '',
    isLiving: true,
    biography: '',
    totemKey: undefined as string | undefined,
})
const form = ref(emptyForm())

const totemSelectItems = computed(() =>
    totems.value.map((t) => ({
        label: `${t.englishName} · ${t.vernac}`,
        value: t.vernac,
    }))
)

const currentTotemDisplay = computed(() => {
    const p = person.value as any
    const rawKey = (p?.totemKey ?? p?.totem ?? '').trim()
    if (!rawKey) return null

    const matched = totems.value.find(
        (t) =>
            t.vernac.toLowerCase() === rawKey.toLowerCase() ||
            t.englishName.toLowerCase() === rawKey.toLowerCase()
    )

    if (matched) {
        return {
            title: `${matched.englishName} · ${matched.vernac}`,
            subtitle: matched.meaning || 'Family totem',
        }
    }

    return {
        title: rawKey,
        subtitle: 'Family totem',
    }
})

async function loadTotems(): Promise<void> {
    try {
        const res = await $fetch<TotemOption[]>('/api/totems', {
            credentials: 'include',
        })
        if (Array.isArray(res) && res.length > 0) {
            totems.value = res
        }
    } catch {
        // Keep fallback list if endpoint isn't available yet
    }
}

async function createCustomTotem(): Promise<void> {
    const vernac = customTotemForm.value.vernac.trim()
    if (!vernac) return

    const englishName = customTotemForm.value.englishName.trim() || vernac
    const meaning = customTotemForm.value.meaning.trim() || 'Custom family totem.'

    isCreatingTotem.value = true
    saveError.value = ''
    try {
        const created = await $fetch<TotemOption>('/api/totems', {
            method: 'POST',
            credentials: 'include',
            body: {
                vernacularName: vernac,
                englishName,
                meaning,
            },
        })
        if (!totems.value.some((t) => t.vernac.toLowerCase() === created.vernac.toLowerCase())) {
            totems.value.push(created)
        }
        form.value.totemKey = created.vernac
    } catch {
        const localItem: TotemOption = { vernac, englishName, meaning, isCustom: true }
        if (!totems.value.some((t) => t.vernac.toLowerCase() === vernac.toLowerCase())) {
            totems.value.push(localItem)
        }
        form.value.totemKey = localItem.vernac
    } finally {
        isCreatingTotem.value = false
        customTotemForm.value = { vernac: '', englishName: '', meaning: '' }
        showNewTotemInput.value = false
    }
}

async function submitMemory(): Promise<void> {
    if (!person.value || !memoryForm.value.title.trim()) return
    isAddingMemory.value = true
    memoryError.value = ''
    try {
        const created = await $fetch<PersonMemoryItem>('/api/memories', {
            method: 'POST',
            credentials: 'include',
            body: {
                title: memoryForm.value.title.trim(),
                story: memoryForm.value.story.trim() || null,
                location: memoryForm.value.location.trim() || null,
                year: memoryForm.value.year ? Number(memoryForm.value.year) : null,
                personId: person.value.id,
            },
        })
        localMemories.value.unshift(created)
        memoryForm.value = { title: '', year: '', location: '', story: '' }
        showAddMemory.value = false
        toast.add({ title: 'Memory added', color: 'success' })
    } catch (err: any) {
        memoryError.value =
            err?.data?.message ?? err?.message ?? 'Could not save memory.'
    } finally {
        isAddingMemory.value = false
    }
}


function startEdit(): void {
    const p = person.value as any
    if (!p) return
    form.value = {
        firstName: p.firstName,
        lastName: p.lastName,
        gender: (p.gender ?? undefined) as Gender | undefined,
        birthDate: p.birthDate ?? '',
        deathDate: p.deathDate ?? '',
        isLiving: p.isLiving,
        biography: p.biography ?? '',
        totemKey: p.totemKey ?? p.totem ?? undefined,
    }
    showNewTotemInput.value = false
    saveError.value = ''
    editing.value = true
}

// Leave edit mode or reset inline memory state when the drawer closes or person changes
watch(open, (isOpen) => {
    if (!isOpen) {
        editing.value = false
        showAddMemory.value = false
        memoryError.value = ''
    }
})

watch(
    () => props.personId,
    () => {
        editing.value = false
        showAddMemory.value = false
        memoryError.value = ''
        localMemories.value = []
        fetchedMemories.value = []
    }
)

function errorMessage(err: any): string {
    const errors = err?.json?.errors
    if (errors) return [...new Set(Object.values(errors).flat())].join(' ')
    return (
        err?.json?.message ?? err?.message ?? 'Could not save your changes. Please try again.'
    )
}

async function save(): Promise<void> {
    if (!person.value) return
    saveError.value = ''
    try {
        await updatePerson({
            id: person.value.id,
            firstName: form.value.firstName.trim(),
            lastName: form.value.lastName.trim(),
            gender: form.value.gender ?? null,
            birthDate: form.value.birthDate || null,
            deathDate: form.value.isLiving ? null : form.value.deathDate || null,
            isLiving: form.value.isLiving,
            biography: form.value.biography.trim() || null,
            totemKey: form.value.totemKey ? form.value.totemKey.trim() : null,
        } as any)
        editing.value = false
        toast.add({ title: 'Changes saved', color: 'success' })
    } catch (err: any) {
        saveError.value = errorMessage(err)
    }
}

async function loadPersonMemories(targetPersonId: string | null): Promise<void> {
    if (!targetPersonId) {
        fetchedMemories.value = []
        return
    }
    loadingMemories.value = true
    try {
        fetchedMemories.value = await $fetch<PersonMemoryItem[]>('/api/memories', {
            credentials: 'include',
            query: { personId: targetPersonId },
        })
    } catch {
        fetchedMemories.value = []
    } finally {
        loadingMemories.value = false
    }
}


watch(
    [() => props.personId, open],
    ([id, isOpen], [prevId]) => {
        if (id !== prevId) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            localMemories.value = []
            fetchedMemories.value = []
        }

        if (!isOpen) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            return
        }

        if (id) {
            loadPersonMemories(id)
        }
    },
    { immediate: true }
)
const fullName = computed(() =>
    person.value ? `${person.value.firstName} ${person.value.lastName}`.trim() : ''
)

const yearOf = (d: string | null | undefined) => (d ? d.slice(0, 4) : null)

const lifeLine = computed(() => {
    const b = yearOf(person.value?.birthDate)
    const d = yearOf(person.value?.deathDate)
    if (b && d) return `b. ${b} · d. ${d}`
    if (b) return `b. ${b}`
    if (d) return `d. ${d}`
    return 'Dates not added'
})

const generationLabel = computed(() => {
    const g = person.value?.generation ?? 0
    if (g === 0) return 'Your generation'
    const n = Math.abs(g)
    return `${n} ${n === 1 ? 'generation' : 'generations'} ${g > 0 ? 'above' : 'below'} you`
})

const addedLabel = computed(() =>
    person.value
        ? new Date(person.value.createdAt).toLocaleDateString('en-ZA', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : ''
)

const personMemories = computed<PersonMemoryItem[]>(() => {
    const serverList = ((person.value as any)?.memories ?? []) as PersonMemoryItem[]
    const merged = [
        ...localMemories.value,
        ...fetchedMemories.value,
        ...serverList,
    ]
    const seen = new Set<string>()
    return merged.filter((m) => {
        if (!m?.id || seen.has(m.id)) return false
        seen.add(m.id)
        return true
    })
})
onMounted(() => {
    loadTotems()
})
</script> -->

<template>
    <UDrawer v-model:open="open" direction="right" :handle="false">
      <template #content>
        <div class="h-full overflow-y-auto flex flex-col p-0 bg-[#FFFCF6] dark:bg-gray-900 border-l border-l-[#E2D7BD] w-[30vw] min-w-[22rem]">
            <div class="flex justify-between items-center p-5">
                <UBadge
                    :ui="{base:'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-1'}"
                >
                    <span class="mr-2 text-xl">·</span> {{ person?.relationLabel ?? 'Family member' }}
                </UBadge>

                <div class="flex justify-end items-end gap-x-3">
                    <UButton
                        icon="i-lucide-share-2"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                    />

                    <UButton
                        v-if="person && canEdit && !editing"
                        icon="i-lucide-pencil"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                        class="cursor-pointer"
                        @click="startEdit"
                    />

                    <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark" @click="open = false" class="pl-4 cursor-pointer"/>
                </div>
            </div>

            <USeparator />

            <!-- Kinship language switcher -->
            <div class="flex items-center justify-between gap-2 px-5 py-2.5 bg-[#F5EEDF]/50 border-b border-[#E2D7BD]">
                <span class="text-[11px] font-medium text-[#6B5D43]">
                    Kinship language
                </span>
                <USelect
                    :model-value="selectedLanguageCode"
                    :items="languageSelectItems"
                    value-key="value"
                    label-key="label"
                    size="xs"
                    class="w-32"
                    :loading="savingPreference"
                    @update:model-value="(val: string | number | null | undefined) => { if (val) selectLanguage(String(val)) }"
                />
            </div>

            <div v-if="isPending" class="p-5 text-sm text-[#6B5D43]">Loading…</div>
            <div v-else-if="isError || !person" class="p-5 text-sm text-red-600">
                We couldn't load this person. Please try again.
            </div>

            <!-- View mode -->
            <div v-else-if="!editing" class="p-5">
                <div class="flex justify-start items-center gap-x-5">
                    <UAvatar
                        :alt="fullName"
                        class="w-24 h-24"
                        :ui="{ root: 'bg-[#F5DCC9]', fallback: 'text-[#8A2E0F] text-2xl font-semibold' }"
                    />

                    <div>
                        <h3 class="text-2xl text-[#D38362] font-bold">{{ fullName }}</h3>
                        <span class="text-[#6B5D43] font-thin text-sm">{{ lifeLine }}</span>
                    </div>
                </div>

                <!-- Resolved vernacular kinship card -->
                <div
                    v-if="resolvedKinship"
                    class="bg-[#F5EEDF]/70 border border-[#E2D7BD] mt-4 px-4 py-2.5 rounded space-y-0.5"
                >
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-[#8A2E0F]">
                            {{ resolvedKinship.vernacularName }}
                        </span>
                        <span class="text-[10px] uppercase text-[#6B5D43]">
                            {{ resolvedKinship.languageName }} · {{ resolvedKinship.side }}
                        </span>
                    </div>
                    <p class="text-xs text-[#1F1A14]">
                        {{ resolvedKinship.englishGloss }}
                    </p>
                    <p v-if="resolvedKinship.culturalMeaning" class="text-xs text-[#6B5D43]">
                        {{ resolvedKinship.culturalMeaning }}
                    </p>
                </div>

                <!-- Totem display card -->
                <div class="bg-[#F5EEDF] mt-5 mb-3 px-4 py-3 flex justify-between items-center gap-x-3">
                    <div class="flex items-center gap-x-4">
                        <Bird :size="28" class="text-[#6B5D43] shrink-0"/>

                        <div v-if="currentTotemDisplay">
                            <p class="font-bold text-[#1F1A14]">
                                {{ currentTotemDisplay.title }}
                            </p>
                            <p class="text-sm -mt-0.5 font-thin text-[#6B5D43]">
                                {{ currentTotemDisplay.subtitle }}
                            </p>
                        </div>
                        <div v-else>
                            <p class="font-bold text-[#1F1A14]">Totem not set yet</p>
                            <p class="text-sm -mt-0.5 font-thin text-[#6B5D43]">Add a totem in edit mode</p>
                        </div>
                    </div>

                    <UButton
                        v-if="!currentTotemDisplay && canEdit"
                        size="xs"
                        variant="outline"
                        color="neutral"
                        class="rounded-full text-xs text-[#8A2E0F] border-[#C8B98F] cursor-pointer shrink-0"
                        @click="startEdit"
                    >
                        + Add totem
                    </UButton>
                </div>

                <!-- Locations display card -->
                <div class="bg-[#F5EEDF] mb-5 px-4 py-3 flex justify-between items-center gap-x-3">
                    <div class="flex items-start gap-x-4">
                        <MapPin :size="26" class="text-[#6B5D43] shrink-0 mt-0.5"/>

                        <div v-if="currentLocation || historicalLocation" class="space-y-1.5">
                            <div v-if="currentLocation" class="flex items-center gap-x-2">
                                <span class="w-2 h-2 rounded-full bg-[#2E7D6B] shrink-0" />
                                <p class="text-xs text-[#1F1A14]">
                                    <span class="font-bold">Current:</span>
                                    {{ currentLocation.city }}, {{ currentLocation.country }}
                                </p>
                            </div>

                            <div v-if="historicalLocation" class="flex items-center gap-x-2">
                                <span class="w-2 h-2 rounded-full bg-[#C88A2E] shrink-0" />
                                <p class="text-xs text-[#1F1A14]">
                                    <span class="font-bold">Historical / Birth:</span>
                                    {{ historicalLocation.city }}, {{ historicalLocation.country }}
                                </p>
                            </div>
                        </div>

                        <div v-else>
                            <p class="font-bold text-[#1F1A14]">Locations not set yet</p>
                            <p class="text-sm -mt-0.5 font-thin text-[#6B5D43]">Add places in edit mode</p>
                        </div>
                    </div>

                    <UButton
                        v-if="!currentLocation && !historicalLocation && canEdit"
                        size="xs"
                        variant="outline"
                        color="neutral"
                        class="rounded-full text-xs text-[#8A2E0F] border-[#C8B98F] cursor-pointer shrink-0"
                        @click="startEdit"
                    >
                        + Add location
                    </UButton>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Generation</p>
                        <p class="text-xs text-[#1F1A14]">{{ generationLabel }}</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Status</p>
                        <p class="text-xs text-[#1F1A14]">{{ person.isLiving ? 'Living' : 'Deceased' }}</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Memories</p>
                        <p class="text-xs text-[#1F1A14]">
                            {{ personMemories.length ? `${personMemories.length} tagged` : 'None yet' }}
                        </p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Added</p>
                        <p class="text-xs text-[#1F1A14]">{{ addedLabel }}</p>
                    </div>
                </div>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">About</p>
                </div>

                <USeparator class="mb-5"/>

                <p v-if="person.biography" class="text-sm text-[#6B5D43] whitespace-pre-line">
                    {{ person.biography }}
                </p>
                <p v-else class="text-sm text-[#9B8B6A]">
                    No biography yet. Use the pencil to add one.
                </p>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">Memories</p>

                    <div class="flex items-center gap-x-1.5">
                        <UButton
                            type="button"
                            variant="ghost"
                            class="text-xs text-[#8A2E0F] hover:bg-[#F5EEDF] rounded-full px-2.5 py-1 cursor-pointer"
                            @click="showAddMemory = !showAddMemory"
                        >
                            {{ showAddMemory ? 'Close' : '+ Add memory' }}
                        </UButton>

                        <UButton
                            :to="person ? `/memories?personId=${person.id}` : '/memories'"
                            class="bg-transparent p-2 text-sm rounded-3xl px-2 hover:bg-white text-[#B8431A] flex justify-end items-center gap-x-2 cursor-pointer"
                        >
                            View All
                            <MoveRightIcon />
                        </UButton>
                    </div>
                </div>

                <USeparator class="mb-5"/>

                <!-- Inline Add Memory Form -->
                <form
                    v-if="showAddMemory"
                    class="mb-4 p-3.5 rounded border border-[#E2D7BD] bg-[#F5EEDF]/60 space-y-2.5"
                    @submit.prevent="submitMemory"
                >
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Title *</label>
                        <UInput
                            v-model="memoryForm.title"
                            placeholder="e.g. Naming ceremony in Soweto"
                            required
                            class="w-full"
                        />
                    </div>

                    <div class="grid grid-cols-2 gap-2">
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Year</label>
                            <UInput
                                v-model="memoryForm.year"
                                type="number"
                                placeholder="1985"
                                class="w-full"
                            />
                        </div>
                        <div>
                            <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Place</label>
                            <UInput
                                v-model="memoryForm.location"
                                placeholder="Soweto"
                                class="w-full"
                            />
                        </div>
                    </div>

                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Story</label>
                        <UTextarea
                            v-model="memoryForm.story"
                            :rows="3"
                            placeholder="Write down the memory or detail..."
                            class="w-full"
                        />
                    </div>

                    <p v-if="memoryError" class="text-xs text-red-600">{{ memoryError }}</p>

                    <div class="flex justify-end gap-2">
                        <UButton
                            type="button"
                            size="xs"
                            variant="ghost"
                            class="text-[#6B5D43] cursor-pointer"
                            @click="showAddMemory = false"
                        >
                            Cancel
                        </UButton>
                        <UButton
                            type="submit"
                            size="xs"
                            :loading="isAddingMemory"
                            class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-full px-4 cursor-pointer"
                        >
                            Save memory
                        </UButton>
                    </div>
                </form>

                <!-- Tagged Memories List -->
                <div v-if="personMemories.length" class="space-y-3">
                    <div
                        v-for="item in personMemories"
                        :key="item.id"
                        class="flex justify-start items-start gap-x-4"
                    >
                        <div class="border rounded border-[#E2D7BD] flex justify-center items-center w-20 h-10 shrink-0 text-xs text-[#6B5D43] bg-[#F5EEDF]">
                            {{ item.year ?? '—' }}
                        </div>

                        <div class="min-w-0 flex-1">
                            <p class="text-[#1F1A14] text-sm font-medium">{{ item.title }}</p>
                            <p v-if="item.location" class="text-[11px] text-[#8A2E0F]">{{ item.location }}</p>
                            <p v-if="item.story" class="text-xs text-[#6B5D43] mt-0.5 whitespace-pre-line">
                                {{ item.story }}
                            </p>
                        </div>
                    </div>
                </div>
                <p v-else class="text-sm text-[#9B8B6A]">No memories tagged yet.</p>
            </div>

            <!-- Edit mode -->
            <form v-else class="p-5 space-y-4" @submit.prevent="save">
                <div class="flex justify-start items-center gap-x-5">
                    <UAvatar
                        :alt="fullName"
                        class="w-24 h-24"
                        :ui="{ root: 'bg-[#F5DCC9]', fallback: 'text-[#8A2E0F] text-2xl font-semibold' }"
                    />
                    <div>
                        <h3 class="text-2xl text-[#D38362] font-bold">Edit details</h3>
                        <span class="text-[#6B5D43] font-thin text-sm">{{ fullName }}</span>
                    </div>
                </div>

                <USeparator />

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">First name *</label>
                        <UInput v-model="form.firstName" required class="w-full" />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Last name *</label>
                        <UInput v-model="form.lastName" required class="w-full" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Gender</label>
                        <USelect
                            v-model="form.gender"
                            :items="['Male', 'Female', 'Other']"
                            placeholder="Select"
                            class="w-full"
                        />
                    </div>
                    <div>
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Birth date</label>
                        <UInput v-model="form.birthDate" type="date" class="w-full" />
                    </div>
                </div>

                <!-- Totem picker / custom totem -->
                <div class="border border-[#E2D7BD] rounded bg-[#F5EEDF]/60 p-3 space-y-2.5">
                    <div class="flex items-center justify-between">
                        <label class="block text-[10.5px] text-[#6B5D43] uppercase">Totem</label>
                        <button
                            type="button"
                            class="text-[11px] font-semibold text-[#B8431A] hover:underline cursor-pointer"
                            @click="showNewTotemInput = !showNewTotemInput"
                        >
                            {{ showNewTotemInput ? 'Pick from list' : '+ New totem' }}
                        </button>
                    </div>

                    <div v-if="!showNewTotemInput">
                        <USelect
                            v-model="form.totemKey"
                            :items="totemSelectItems"
                            value-key="value"
                            label-key="label"
                            placeholder="Select a totem (optional)"
                            class="w-full"
                        />
                    </div>

                    <div v-else class="space-y-2">
                        <UInput
                            v-model="customTotemForm.vernac"
                            placeholder="Clan / Vernacular name (e.g. Mokoena / Ndlovu)"
                            class="w-full"
                        />
                        <div class="grid grid-cols-2 gap-2">
                            <UInput
                                v-model="customTotemForm.englishName"
                                placeholder="English name (optional)"
                                class="w-full"
                            />
                            <UInput
                                v-model="customTotemForm.meaning"
                                placeholder="Meaning (optional)"
                                class="w-full"
                            />
                        </div>
                        <div class="flex justify-end">
                            <UButton
                                type="button"
                                size="xs"
                                :loading="isCreatingTotem"
                                class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-full px-3 cursor-pointer"
                                @click="createCustomTotem"
                            >
                                Save totem
                            </UButton>
                        </div>
                    </div>
                </div>

                <!-- Locations editor -->
                <div class="border border-[#E2D7BD] rounded bg-[#F5EEDF]/60 p-3 space-y-3">
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase">Locations (Earth View)</label>

                    <div class="space-y-1.5">
                        <div class="flex items-center gap-x-1.5">
                            <span class="w-2 h-2 rounded-full bg-[#2E7D6B]" />
                            <span class="text-xs font-medium text-[#1F1A14]">Current residence</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <UInput
                                v-model="form.currentCity"
                                placeholder="City (e.g. Polokwane)"
                                class="w-full"
                            />
                            <UInput
                                v-model="form.currentCountry"
                                placeholder="Country (e.g. South Africa)"
                                class="w-full"
                            />
                        </div>
                    </div>

                    <div class="space-y-1.5 pt-2 border-t border-[#E2D7BD]/70">
                        <div class="flex items-center gap-x-1.5">
                            <span class="w-2 h-2 rounded-full bg-[#C88A2E]" />
                            <span class="text-xs font-medium text-[#1F1A14]">Historical / Birthplace</span>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <UInput
                                v-model="form.historicalCity"
                                placeholder="City (e.g. London)"
                                class="w-full"
                            />
                            <UInput
                                v-model="form.historicalCountry"
                                placeholder="Country (e.g. United Kingdom)"
                                class="w-full"
                            />
                        </div>
                    </div>
                </div>

                <UCheckbox v-model="form.isLiving" label="This person is living" />

                <div v-if="!form.isLiving">
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">Date of death</label>
                    <UInput v-model="form.deathDate" type="date" class="w-full" />
                </div>

                <div>
                    <label class="block text-[10.5px] text-[#6B5D43] uppercase mb-1">About</label>
                    <UTextarea
                        v-model="form.biography"
                        :rows="5"
                        placeholder="Add a short biography or a note about this person"
                        class="w-full"
                    />
                </div>

                <p v-if="saveError" class="text-xs text-red-600">{{ saveError }}</p>

                <div class="flex justify-end gap-2 pt-2">
                    <UButton
                        type="button"
                        variant="ghost"
                        class="text-[#6B5D43] cursor-pointer"
                        :disabled="isSaving"
                        @click="editing = false"
                    >
                        Cancel
                    </UButton>
                    <UButton
                        type="submit"
                        :loading="isSaving"
                        class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5 cursor-pointer"
                    >
                        Save changes
                    </UButton>
                </div>
            </form>
        </div>
      </template>
    </UDrawer>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toRef, watch } from 'vue';
import { Bird, MapPin, MoveRightIcon } from 'lucide-vue-next';
import { treeApiFactory } from '~/features/dashboard/tree/api';
import { useToast } from '#imports';
import { useIndigenousLanguage, type LineageSideKey } from '~/composables/useIndigenousLanguage'

const {
    selectedLanguageCode,
    languages,
    terms,
    savingPreference,
    fetchLanguages,
    fetchTerms,
    selectLanguage,
    findTerm,
} = useIndigenousLanguage()

function inferRelationKeyAndSide(p: any): { relationKey: string | null; side: LineageSideKey } {
    const raw = `${p?.relationKey ?? ''} ${p?.relationLabel ?? ''}`.toLowerCase()

    let side: LineageSideKey = 'Neutral'
    if (p?.lineageSide === 1 || p?.lineageSide === 'Paternal' || raw.includes('paternal') || raw.includes("father's")) {
        side = 'Paternal'
    } else if (p?.lineageSide === 2 || p?.lineageSide === 'Maternal' || raw.includes('maternal') || raw.includes("mother's")) {
        side = 'Maternal'
    }

    if (raw.includes('uncle')) return { relationKey: 'Uncle', side }
    if (raw.includes('aunt')) return { relationKey: 'Aunt', side }
    if (raw.includes('grandparent') || raw.includes('grandfather') || raw.includes('grandmother')) {
        return { relationKey: 'Grandparent', side }
    }
    if (raw.includes('father') || raw.includes('dad')) return { relationKey: 'Father', side }
    if (raw.includes('mother') || raw.includes('mom')) return { relationKey: 'Mother', side }
    if (raw.includes('sibling') || raw.includes('brother') || raw.includes('sister')) {
        return { relationKey: 'Sibling', side }
    }
    if (raw.includes('child') || raw.includes('son') || raw.includes('daughter')) {
        return { relationKey: 'Child', side }
    }

    return { relationKey: p?.relationKey ?? null, side }
}
function handleLanguageChange(val: unknown): void {
    if (typeof val === 'string' || typeof val === 'number') {
        selectLanguage(String(val))
    }
}
const languageSelectItems = computed(() =>
    languages.value.map((l) => ({
        label: l.languageName,
        value: l.languageCode,
    }))
)

const resolvedKinship = computed(() => {
    if (!person.value) return null
    const { relationKey, side } = inferRelationKeyAndSide(person.value)
    if (!relationKey) return null
    return findTerm(relationKey, side, selectedLanguageCode.value)
})

type Gender = 'Male' | 'Female' | 'Other'

interface TotemOption {
    id?: string
    englishName: string
    vernac: string
    meaning?: string | null
    isCustom?: boolean
}

interface PersonMemoryItem {
    id: string
    title: string
    story?: string | null
    location?: string | null
    year?: number | null
    createdAt?: string
}

interface PersonLocationItem {
    id?: string
    city: string
    country: string
    countryCode?: string
    latitude?: number
    longitude?: number
    type: number | 'Current' | 'Historical'
}

const open = defineModel<boolean>('open', {
    default: false
})

const props = withDefaults(
    defineProps<{
        personId: string | null
        canEdit?: boolean
    }>(),
    {
        canEdit: true,
    }
)

const toast = useToast()

const {
    data: person,
    isPending,
    isError,
} = treeApiFactory.queries.usePerson(toRef(props, 'personId'))

const { mutateAsync: updatePerson, isPending: isSaving } =
    treeApiFactory.mutations.useUpdatePerson()

const editing = ref(false)
const saveError = ref('')
const showNewTotemInput = ref(false)
const isCreatingTotem = ref(false)

const showAddMemory = ref(false)
const isAddingMemory = ref(false)
const memoryError = ref('')
const localMemories = ref<PersonMemoryItem[]>([])

const memoryForm = ref({
    title: '',
    year: '',
    location: '',
    story: '',
})

const fallbackTotems: TotemOption[] = [
    { englishName: 'Elephant', vernac: 'ndlovu', meaning: 'Memory, dignity.' },
    { englishName: 'Crocodile', vernac: 'ngwenya', meaning: 'Patience, endurance.' },
    { englishName: 'Lion', vernac: 'iBhubesi', meaning: 'Courage, leadership.' },
    { englishName: 'Eagle', vernac: 'uKhozi', meaning: 'Vision, clarity.' },
    { englishName: 'Leopard', vernac: 'iNgwe', meaning: 'Grace, resilience.' },
    { englishName: 'Buffalo', vernac: 'iNyathi', meaning: 'Strength, unity.' },
    { englishName: 'Rhino', vernac: 'uBhejane', meaning: 'Steadfastness, protection.' },
    { englishName: 'Antelope', vernac: 'iMpala', meaning: 'Agility, vigilance.' },
    { englishName: 'Tortoise', vernac: 'uFudu', meaning: 'Wisdom, longevity.' },
    { englishName: 'Hippo', vernac: 'iMvubu', meaning: 'Groundedness, family bond.' },
    { englishName: 'Zebra', vernac: 'iDube', meaning: 'Identity, harmony.' },
    { englishName: 'Crane', vernac: 'iNdwe', meaning: 'Honour, peace.' },
]

const totems = ref<TotemOption[]>([...fallbackTotems])

const customTotemForm = ref({
    vernac: '',
    englishName: '',
    meaning: '',
})

const fetchedMemories = ref<PersonMemoryItem[]>([])
const loadingMemories = ref(false)

const emptyForm = () => ({
    firstName: '',
    lastName: '',
    gender: undefined as Gender | undefined,
    birthDate: '',
    deathDate: '',
    isLiving: true,
    biography: '',
    totemKey: undefined as string | undefined,
    currentCity: '',
    currentCountry: '',
    historicalCity: '',
    historicalCountry: '',
})
const form = ref(emptyForm())

const currentLocation = computed<PersonLocationItem | null>(() => {
    const locs = ((person.value as any)?.locations ?? []) as PersonLocationItem[]
    return locs.find((l) => l.type === 1 || l.type === 'Current') ?? null
})

const historicalLocation = computed<PersonLocationItem | null>(() => {
    const locs = ((person.value as any)?.locations ?? []) as PersonLocationItem[]
    return locs.find((l) => l.type === 2 || l.type === 'Historical') ?? null
})

const totemSelectItems = computed(() =>
    totems.value.map((t) => ({
        label: `${t.englishName} · ${t.vernac}`,
        value: t.vernac,
    }))
)

const currentTotemDisplay = computed(() => {
    const p = person.value as any
    const rawKey = (p?.totemKey ?? p?.totem ?? '').trim()
    if (!rawKey) return null

    const matched = totems.value.find(
        (t) =>
            t.vernac.toLowerCase() === rawKey.toLowerCase() ||
            t.englishName.toLowerCase() === rawKey.toLowerCase()
    )

    if (matched) {
        return {
            title: `${matched.englishName} · ${matched.vernac}`,
            subtitle: matched.meaning || 'Family totem',
        }
    }

    return {
        title: rawKey,
        subtitle: 'Family totem',
    }
})

async function loadTotems(): Promise<void> {
    try {
        const res = await $fetch<TotemOption[]>('/api/totems', {
            credentials: 'include',
        })
        if (Array.isArray(res) && res.length > 0) {
            totems.value = res
        }
    } catch {
        // Keep fallback list if endpoint isn't available yet
    }
}

async function createCustomTotem(): Promise<void> {
    const vernac = customTotemForm.value.vernac.trim()
    if (!vernac) return

    const englishName = customTotemForm.value.englishName.trim() || vernac
    const meaning = customTotemForm.value.meaning.trim() || 'Custom family totem.'

    isCreatingTotem.value = true
    saveError.value = ''
    try {
        const created = await $fetch<TotemOption>('/api/totems', {
            method: 'POST',
            credentials: 'include',
            body: {
                vernacularName: vernac,
                englishName,
                meaning,
            },
        })
        if (!totems.value.some((t) => t.vernac.toLowerCase() === created.vernac.toLowerCase())) {
            totems.value.push(created)
        }
        form.value.totemKey = created.vernac
    } catch {
        const localItem: TotemOption = { vernac, englishName, meaning, isCustom: true }
        if (!totems.value.some((t) => t.vernac.toLowerCase() === vernac.toLowerCase())) {
            totems.value.push(localItem)
        }
        form.value.totemKey = localItem.vernac
    } finally {
        isCreatingTotem.value = false
        customTotemForm.value = { vernac: '', englishName: '', meaning: '' }
        showNewTotemInput.value = false
    }
}

async function submitMemory(): Promise<void> {
    if (!person.value || !memoryForm.value.title.trim()) return
    isAddingMemory.value = true
    memoryError.value = ''
    try {
        const created = await $fetch<PersonMemoryItem>('/api/memories', {
            method: 'POST',
            credentials: 'include',
            body: {
                title: memoryForm.value.title.trim(),
                story: memoryForm.value.story.trim() || null,
                location: memoryForm.value.location.trim() || null,
                year: memoryForm.value.year ? Number(memoryForm.value.year) : null,
                personId: person.value.id,
            },
        })
        localMemories.value.unshift(created)
        memoryForm.value = { title: '', year: '', location: '', story: '' }
        showAddMemory.value = false
        toast.add({ title: 'Memory added', color: 'success' })
    } catch (err: any) {
        memoryError.value =
            err?.data?.message ?? err?.message ?? 'Could not save memory.'
    } finally {
        isAddingMemory.value = false
    }
}

function startEdit(): void {
    if (!props.canEdit) return
    const p = person.value as any
    if (!p) return
    form.value = {
        firstName: p.firstName,
        lastName: p.lastName,
        gender: (p.gender ?? undefined) as Gender | undefined,
        birthDate: p.birthDate ? String(p.birthDate).slice(0, 10) : '',
        deathDate: p.deathDate ? String(p.deathDate).slice(0, 10) : '',
        isLiving: p.isLiving,
        biography: p.biography ?? '',
        totemKey: p.totemKey ?? p.totem ?? undefined,
        currentCity: currentLocation.value?.city ?? '',
        currentCountry: currentLocation.value?.country ?? '',
        historicalCity: historicalLocation.value?.city ?? '',
        historicalCountry: historicalLocation.value?.country ?? '',
    }
    showNewTotemInput.value = false
    saveError.value = ''
    editing.value = true
}

function errorMessage(err: any): string {
    const errors = err?.json?.errors
    if (errors) return [...new Set(Object.values(errors).flat())].join(' ')
    return (
        err?.json?.message ?? err?.message ?? 'Could not save your changes. Please try again.'
    )
}

async function save(): Promise<void> {
    if (!person.value) return
    saveError.value = ''
    try {
        await updatePerson({
            id: person.value.id,
            firstName: form.value.firstName.trim(),
            lastName: form.value.lastName.trim(),
            gender: form.value.gender ?? null,
            birthDate: form.value.birthDate || null,
            deathDate: form.value.isLiving ? null : form.value.deathDate || null,
            isLiving: form.value.isLiving,
            biography: form.value.biography.trim() || null,
            totemKey: form.value.totemKey ? form.value.totemKey.trim() : null,
            currentCity: form.value.currentCity.trim() || null,
            currentCountry: form.value.currentCountry.trim() || null,
            historicalCity: form.value.historicalCity.trim() || null,
            historicalCountry: form.value.historicalCountry.trim() || null,
        } as any)
        editing.value = false
        toast.add({ title: 'Changes saved', color: 'success' })
    } catch (err: any) {
        saveError.value = errorMessage(err)
    }
}

async function loadPersonMemories(targetPersonId: string | null): Promise<void> {
    if (!targetPersonId) {
        fetchedMemories.value = []
        return
    }
    loadingMemories.value = true
    try {
        fetchedMemories.value = await $fetch<PersonMemoryItem[]>('/api/memories', {
            credentials: 'include',
            query: { personId: targetPersonId },
        })
    } catch {
        fetchedMemories.value = []
    } finally {
        loadingMemories.value = false
    }
}

watch(
    [() => props.personId, open],
    ([id, isOpen], [prevId]) => {
        if (id !== prevId) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            localMemories.value = []
            fetchedMemories.value = []
        }

        if (!isOpen) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            return
        }

        if (id) {
            loadPersonMemories(id)
        }
    },
    { immediate: true }
)

const fullName = computed(() =>
    person.value ? `${person.value.firstName} ${person.value.lastName}`.trim() : ''
)

const yearOf = (d: string | null | undefined) => (d ? d.slice(0, 4) : null)

const lifeLine = computed(() => {
    const b = yearOf(person.value?.birthDate)
    const d = yearOf(person.value?.deathDate)
    if (b && d) return `b. ${b} · d. ${d}`
    if (b) return `b. ${b}`
    if (d) return `d. ${d}`
    return 'Dates not added'
})

const generationLabel = computed(() => {
    const g = person.value?.generation ?? 0
    if (g === 0) return 'Your generation'
    const n = Math.abs(g)
    return `${n} ${n === 1 ? 'generation' : 'generations'} ${g > 0 ? 'above' : 'below'} you`
})

const addedLabel = computed(() =>
    person.value
        ? new Date(person.value.createdAt).toLocaleDateString('en-ZA', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
          })
        : ''
)

const personMemories = computed<PersonMemoryItem[]>(() => {
    const serverList = ((person.value as any)?.memories ?? []) as PersonMemoryItem[]
    const merged = [
        ...localMemories.value,
        ...fetchedMemories.value,
        ...serverList,
    ]
    const seen = new Set<string>()
    return merged.filter((m) => {
        if (!m?.id || seen.has(m.id)) return false
        seen.add(m.id)
        return true
    })
})

onMounted(() => {
    loadTotems()
})
</script>