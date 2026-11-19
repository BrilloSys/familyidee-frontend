<!-- <template>
    <UDrawer v-model:open="open" direction="right" :handle="false">
      <template #content>
        <div class="h-full overflow-y-auto flex flex-col p-0 bg-[#FFFCF6] dark:bg-gray-900 border-l border-l-[#E2D7BD] w-[30vw]">
            <div class="flex justify-between items-center p-5">
                <UBadge 
                    :ui="{base:'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-1'}"
                > 
                    <span class="mr-2 text-xl">·</span> Maternal grandfather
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
                        icon="i-lucide-pencil"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                    />

                    <UButton color="gray" variant="ghost" icon="i-heroicons-x-mark" @click="open = true" class="pl-4"/>
                </div>
            </div>

            <USeparator />

            <div class="p-5">
                <div class="flex justify-start items-center gap-x-5">
                    <UAvatar src="https://github.com/benjamincanac.png" class="w-24 h-24"/>

                    <div>
                        <h3 class="text-2xl text-[#D38362] font-bold">{{person?.name}} {{ person?.surname }}</h3>
                        <span class="text-[#6B5D43] font-thin text-sm">b. {{ person?.yearOfBirth }}</span> · <span class="text-[#6B5D43] font-thin text-sm">Johannessburg, ZA</span>
                    </div>
                </div>

                <div class="bg-[#F5EEDF] my-5 px-4 py-3 flex justify-start items-center gap-x-5 p-5">
                    <Bird :size="28" class="text-[#6B5D43]"/>

                    <div>
                        <p>
                            <span class="font-bold">Antelope</span>
                            <span class="mx-1">·</span>
                            <span>iMpala</span>
                        </p>
                        <p class="text-sm -mt-1 font-thin text-[#6B5D43]">Grace, agility</p>
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Generation</p>
                        <p class="text-xs text-[#1F1A14]">Gen 2</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Side</p>
                        <p class="text-xs text-[#1F1A14]">Paternal</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Memories</p>
                        <p class="text-xs text-[#1F1A14]">2 tagged</p>
                    </div>
                    <div>
                        <p class="text-[10.5px] text-[#6B5D43] uppercase">Added</p>
                        <p class="text-xs text-[#1F1A14]">12 Jan 2026</p>
                    </div>
                </div>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">Memories</p>

                    <UButton class="bg-transparent p-2 text-sm rounded-3xl px-2 hover:bg-white text-[#B8431A] flex justify-end items-center gap-x-2">
                        View All
                        <MoveRightIcon />
                    </UButton>
                </div>

                <USeparator  class="mb-5"/>

                <div>
                    <div class="flex justify-start items-start gap-x-5">
                        <div class="border rounded border-[#E2D7BD] flex justify-center items-center w-24 h-10 text-xs text-[#9B8B6A] bg-[#F5EEDF]">
                            1985
                        </div>

                        <div>
                            <p class="text-[#1F1A14] text-sm">Nomvula's naming ceremony</p>
                            <p class="text-xs text-[#9B8B6A]">Soweto, 1968. Vusi taught her to read by candlelight that same year.</p>
                        </div>
                    </div>

                    <USeparator  class="my-2.5"/>

                    <div class="flex justify-start items-start gap-x-5">
                        <div class="border rounded border-[#E2D7BD] flex justify-center items-center w-24 h-10 text-xs text-[#9B8B6A] bg-[#F5EEDF]">
                            2011
                        </div>

                        <div>
                            <p class="text-[#1F1A14] text-sm">Mkhulu Vusi’s last letter</p>
                            <p class="text-xs text-[#9B8B6A]">
                                A typed letter to his great-grandchildren. We kept it.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </template>
    </UDrawer>
</template>

<script setup lang="ts">
import { USeparator } from '#components';
import type { PersonNodeType } from '~/features/dashboard/tree/api/types';
import { Bird , MoveRightIcon} from 'lucide-vue-next';
import Ndlovu from '../Totem/Ndlovu.vue';

const open = defineModel<boolean>('open', { 
    default: false
})

type Props = {
    person: PersonNodeType | null
}

const props = withDefaults(defineProps<Props>(), {
    person: null
})
</script>

 -->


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
                        v-if="person && !editing"
                        icon="i-lucide-pencil"
                        size="xs"
                        color="neutral"
                        variant="outline"
                        :ui="{base: 'p-2'}"
                        @click="startEdit"
                    />

                    <UButton color="neutral" variant="ghost" icon="i-heroicons-x-mark" @click="open = false" class="pl-4"/>
                </div>
            </div>

            <USeparator />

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

                <div class="bg-[#F5EEDF] my-5 px-4 py-3 flex justify-start items-center gap-x-5 p-5">
                    <Bird :size="28" class="text-[#6B5D43]"/>

                    <div>
                        <p class="font-bold">Totem not set yet</p>
                        <p class="text-sm -mt-1 font-thin text-[#6B5D43]">Totems arrive with the clan catalogue</p>
                    </div>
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
                        <p class="text-xs text-[#1F1A14]">None yet</p>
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

                <USeparator  class="mb-5"/>

                <p v-if="person.biography" class="text-sm text-[#6B5D43] whitespace-pre-line">
                    {{ person.biography }}
                </p>
                <p v-else class="text-sm text-[#9B8B6A]">
                    No biography yet. Use the pencil to add one.
                </p>

                <USeparator class="mt-5"/>

                <div class="flex justify-between items-center my-2">
                    <p class="text-sm font-bold text-[#1F1A14]">Memories</p>

                    <UButton
                        to="/memories"
                        class="bg-transparent p-2 text-sm rounded-3xl px-2 hover:bg-white text-[#B8431A] flex justify-end items-center gap-x-2"
                    >
                        View All
                        <MoveRightIcon />
                    </UButton>
                </div>

                <USeparator  class="mb-5"/>

                <p class="text-sm text-[#9B8B6A]">No memories tagged yet.</p>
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
                        class="text-[#6B5D43]"
                        :disabled="isSaving"
                        @click="editing = false"
                    >
                        Cancel
                    </UButton>
                    <UButton
                        type="submit"
                        :loading="isSaving"
                        class="bg-[#B8431A] hover:bg-[#cf4209] text-white rounded-3xl px-5"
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
import { computed, ref, toRef, watch } from 'vue';
import { Bird, MoveRightIcon } from 'lucide-vue-next';
import { treeApiFactory } from '~/features/dashboard/tree/api';
import { useToast } from '#imports';

type Gender = 'Male' | 'Female' | 'Other'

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

const emptyForm = () => ({
    firstName: '',
    lastName: '',
    gender: undefined as Gender | undefined,
    birthDate: '',
    deathDate: '',
    isLiving: true,
    biography: '',
})
const form = ref(emptyForm())

function startEdit(): void {
    const p = person.value
    if (!p) return
    form.value = {
        firstName: p.firstName,
        lastName: p.lastName,
        gender: (p.gender ?? undefined) as Gender | undefined,
        birthDate: p.birthDate ?? '',
        deathDate: p.deathDate ?? '',
        isLiving: p.isLiving,
        biography: p.biography ?? '',
    }
    saveError.value = ''
    editing.value = true
}

// Leave edit mode when the drawer closes or a different person is opened
watch(open, (isOpen) => {
    if (!isOpen) editing.value = false
})
watch(
    () => props.personId,
    () => {
        editing.value = false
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
        })
        editing.value = false
        toast.add({ title: 'Changes saved', color: 'success' })
    } catch (err: any) {
        saveError.value = errorMessage(err)
    }
}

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
</script>
