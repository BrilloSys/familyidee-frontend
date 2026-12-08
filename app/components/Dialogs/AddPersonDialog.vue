
<template>
  <UModal v-model:open="open" class="bg-[#FFFCF6] rounded">
    <template #content>
      <form class="min-h-[30vh] 2xl:min-h-[20vh]" @submit.prevent="handleSubmit">
        <!-- Header -->
        <div class="flex justify-between items-start mb-2 px-5 pt-3 pb-2">
          <div>
            <h1 class="font-bold text-lg font-display text-[#181D27]">
              Add Person
            </h1>
            <p class="text-xs text-[#6B5D43]">New person</p>
          </div>

          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            class="text-[#A4A7AE] hover:bg-transparent cursor-pointer -mt-1 -mr-1"
            type="button"
            @click="open = false"
          />
        </div>

        <USeparator
          :ui="{
            border: 'border-[#E2D7BD]',
          }"
        />

        <div class="my-5 grid grid-cols-2 gap-5 px-5">
          <div>
            <p class="text-xs font-semibold text-[#1F1A14] mb-1">First name</p>
            <UInput
              v-model="form.firstName"
              placeholder="e.g Buhle"
              required
              class="w-full"
              :ui="{
                base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
                ring: 'ring-0',
                focus: 'ring-1 ring-[#B8431A]',
              }"
            />
          </div>

          <div>
            <p class="text-xs font-semibold text-[#1F1A14] mb-1">Surname</p>
            <UInput
              v-model="form.lastName"
              placeholder="e.g Dlamini"
              required
              class="w-full"
              :ui="{
                base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
                ring: 'ring-0',
                focus: 'ring-1 ring-[#B8431A]',
              }"
            />
          </div>

          <div>
            <p class="text-xs font-semibold text-[#1F1A14] mb-1">Birth year</p>
            <UInput
              v-model="form.birthYear"
              placeholder="1941"
              type="number"
              class="w-full"
              :ui="{
                base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
                ring: 'ring-0',
                focus: 'ring-1 ring-[#B8431A]',
              }"
            />
          </div>

          <div>
            <p class="text-xs font-semibold text-[#1F1A14] mb-1">Place</p>
            <UInput
              v-model="form.place"
              placeholder="e.g Eshowe, KZN"
              class="w-full"
              :ui="{
                base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
                ring: 'ring-0',
                focus: 'ring-1 ring-[#B8431A]',
              }"
            />
          </div>
        </div>

        <!-- Email -->
        <div class="px-5 mb-5">
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">
            Email address (optional)
          </p>
          <UInput
            v-model="form.email"
            type="email"
            placeholder="e.g. buhle@example.com"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
          <p class="text-[11px] text-[#6B5D43] mt-1">
            If this person has an account, their verified email can help link
            them to this family tree.
          </p>
        </div>
        
        <div class="px-5 mb-5">
  <p class="text-xs font-semibold text-[#1F1A14] mb-1">
    Relationship
  </p>

  <UInput
    v-model="form.relationType"
    placeholder="e.g. Mother, Umama, Baba, Aunt, Malume..."
    class="w-full"
    :ui="inputUi"
  />

  <p class="text-[11px] text-[#6B5D43] mt-1">
    Enter the relationship in English or your preferred Indigenous language.
  </p>
</div>
        <div class="px-5 mb-5">
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">Relationship</p>
          <UInput
            v-model="form.relationType"
            placeholder="Parent"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
        </div>

        <div class="mb-5 px-5">
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">
            Totem (optional)
          </p>
          <UInput
            v-model="form.totem"
            placeholder="e.g. Ndlovu"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
        </div>

        <p v-if="errorMessage" class="text-xs text-red-600 px-5 mb-3">
          {{ errorMessage }}
        </p>

        <div class="flex justify-between items-center gap-x-5 w-full p-5 bg-[#F5EEDF]">
          <div class="text-xs">
            <p class="text-[#6B5D43] text-xs">
              You can edit any detail later.
            </p>
          </div>

          <div class="flex justify-end items-center gap-x-3">
            <UButton
              type="button"
              class="bg-transparent text-sm px-3 rounded-full hover:bg-white text-[#414651] cursor-pointer"
              @click="open = false"
            >
              Cancel
            </UButton>

            <UButton
              type="submit"
              :loading="isPending"
              class="bg-[#D92D20] text-sm hover:bg-[#D92D20]/90 rounded-full px-3 text-white cursor-pointer"
            >
              Add to tree
            </UButton>
          </div>
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { USeparator } from '#components'
import { treeApiFactory } from '~/features/dashboard/tree/api'

const open = defineModel<boolean>('open', {
  default: false,
})

const props = defineProps<{
  treeId?: string
}>()
const errorMessage = ref('')
const inputUi = {
  base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
  ring: 'ring-0',
  focus: 'ring-1 ring-[#B8431A]',
}

const form = ref({
  firstName: '',
  lastName: '',
  birthYear: '',
  place: '',
  email: '',
  relationType: 'Parent',
  totem: '',
  gender: '' as 'Male' | 'Female' | 'Other' | '',
})

const { mutateAsync: addPerson, isPending } =
  treeApiFactory.mutations.useAddPerson()

const handleSubmit = async () => {
  errorMessage.value = ''

  try {
    const birthDate = form.value.birthYear
      ? `${form.value.birthYear}-01-01`
      : null
    await addPerson({
  treeId: props.treeId,
  firstName: form.value.firstName.trim(),
  lastName: form.value.lastName.trim(),
  relationType: form.value.relationType.trim(),
  birthDate,
  gender: form.value.gender || undefined,
  email: form.value.email.trim().toLowerCase() || undefined,
})

    form.value = {
      firstName: '',
      lastName: '',
      birthYear: '',
      place: '',
      email: '',
      relationType: 'Parent',
      totem: '',
      gender: '',
    }

    open.value = false
  } catch (err: any) {
    errorMessage.value =
      err?.data?.message ||
      err?.message ||
      'Failed to add family member.'
  }
}

</script>
