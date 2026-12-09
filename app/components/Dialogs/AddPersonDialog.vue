<template>
  <UModal
    v-model:open="open"
    :title="relativeTo ? 'Add relative' : 'Add person'"
    :description="relativeTo ? 'Add a family member related to ' + relativeTo.name + '.' : 'Add a member to the family tree.'"
    :close="!isPending"
    :dismissible="!isPending"
  >
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div class="grid gap-4 sm:grid-cols-2">
          <UFormField label="First name" required>
            <UInput v-model="form.firstName" required maxlength="100" autocomplete="given-name" class="w-full" />
          </UFormField>
          <UFormField label="Surname" required>
            <UInput v-model="form.lastName" required maxlength="100" autocomplete="family-name" class="w-full" />
          </UFormField>
          <UFormField label="Birth year">
            <UInput v-model="form.birthYear" type="number" min="1" max="9999" class="w-full" />
          </UFormField>
          <UFormField label="Gender">
            <USelect v-model="form.gender" :items="genders" placeholder="Choose a value" class="w-full" />
          </UFormField>
        </div>
        <UFormField label="Relationship" :required="!!relativeTo"
          :help="relativeTo ? undefined : 'Enter the relationship in English or your preferred Indigenous language.'">
          <USelect v-if="relativeTo" v-model="form.relationType" :items="relationships"
            placeholder="Choose a relationship" class="w-full" />
          <UInput v-else v-model="form.relationType" placeholder="Parent" class="w-full" />
        </UFormField>
        <UFormField label="Email address (optional)"
          help="A verified email can help link this person’s account to this tree.">
          <UInput v-model="form.email" type="email" autocomplete="email" class="w-full" />
        </UFormField>
        <UFormField label="Totem (optional)">
          <UInput v-model="form.totem" placeholder="e.g. Ndlovu" class="w-full" />
        </UFormField>
        <p v-if="errorMessage" role="alert" class="text-sm text-red-700">{{ errorMessage }}</p>
        <div class="flex justify-end gap-2">
          <UButton type="button" color="neutral" variant="ghost" :disabled="isPending" @click="open = false">Cancel</UButton>
          <UButton type="submit" :loading="isPending" :disabled="isPending || (!!relativeTo && !form.relationType)"
            class="bg-[#8a2e0f] text-white hover:bg-[#6b2f0e]">Add to tree</UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { treeApiFactory } from '~/features/dashboard/tree/api'

const open = defineModel<boolean>('open', { default: false })
const props = defineProps<{
  treeId?: string
  relativeTo?: { id: string; name: string; hasParents: boolean }
}>()

const relationships = ['Parent', 'Child', 'Sibling', 'Partner']
type Gender = 'Female' | 'Male' | 'Other'
const genders: Gender[] = ['Female', 'Male', 'Other']
const errorMessage = ref('')
const form = ref(newForm())
const { mutateAsync: addPerson, isPending } = treeApiFactory.mutations.useAddPerson()

function newForm() {
  return {
    firstName: '',
    lastName: '',
    birthYear: '',
    email: '',
    relationType: props.relativeTo ? '' : 'Parent',
    totem: '',
    gender: undefined as Gender | undefined,
  }
}

watch(open, isOpen => {
  if (!isOpen) return
  form.value = newForm()
  errorMessage.value = ''
})

async function handleSubmit() {
  if (isPending.value) return
  errorMessage.value = ''

  const { firstName, lastName, birthYear, gender, email, totem, relationType } = form.value
  if (!firstName.trim() || !lastName.trim()) {
    errorMessage.value = 'Enter a first name and surname.'
    return
  }
  if (props.relativeTo && relationType === 'Sibling' && !props.relativeTo.hasParents) {
    errorMessage.value = 'Record a parent first so the tree can connect the siblings.'
    return
  }

  try {
    await addPerson({
      treeId: props.treeId,
      targetPersonId: props.relativeTo?.id,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      relationType: relationType.trim() || undefined,
      birthDate: birthYear ? String(birthYear).padStart(4, '0') + '-01-01' : null,
      gender,
      email: email.trim().toLowerCase() || undefined,
      totem: totem.trim() || undefined,
    })
    open.value = false
  } catch (error) {
    const failure = error as { json?: { message?: string }; data?: { message?: string }; status?: number }
    errorMessage.value = failure?.json?.message || failure?.data?.message ||
      (failure?.status === 403 ? 'Your account cannot add a member to this tree.' : 'Couldn’t add this family member. Please try again.')
  }
}
</script>
