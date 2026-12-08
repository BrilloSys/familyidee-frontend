
<template>
  <div>
    <button
      type="button"
      @click="isOpen = true"
      class="inline-flex items-center gap-2 rounded-lg bg-[#6B4F35] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#523C29]"
    >
      <span class="text-lg">+</span>
      Add Family Tree
    </button>

    <div
      v-if="isOpen"
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      @click.self="closeModal"
    >
      <div class="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl">
        <div class="mb-6 flex items-start justify-between">
          <div>
            <h2 class="text-xl font-bold text-[#30251D]">
              Create Family Tree
            </h2>
            <p class="mt-1 text-sm text-gray-500">
              Register the supplier and prepare their family tree.
            </p>
          </div>

          <button
            type="button"
            @click="closeModal"
            class="text-2xl text-gray-400 hover:text-gray-700"
          >
            &times;
          </button>
        </div>

        <form @submit.prevent="createTree" class="space-y-4">
          <div>
            <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-[#8A7057]">
              Supplier details
            </h3>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-sm font-medium">First name *</label>
                <input
                  v-model.trim="form.firstName"
                  required
                  maxlength="100"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
                  placeholder="First name"
                />
              </div>

              <div>
                <label class="mb-1 block text-sm font-medium">Surname *</label>
                <input
                  v-model.trim="form.lastName"
                  required
                  maxlength="100"
                  class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
                  placeholder="Surname"
                />
              </div>
            </div>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">Supplier email *</label>
            <input
              v-model.trim="form.email"
              type="email"
              required
              maxlength="256"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
              placeholder="supplier@example.com"
            />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">
              Phone number
            </label>
            <input
              v-model.trim="form.phoneNumber"
              type="tel"
              maxlength="30"
              class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
              placeholder="Phone number"
            />
          </div>

          <hr class="border-gray-200" />

          <div>
            <h3 class="mb-3 text-sm font-bold uppercase tracking-wide text-[#8A7057]">
              Family tree details
            </h3>

            <div>
              <label class="mb-1 block text-sm font-medium">
                Family tree name *
              </label>
              <input
                v-model.trim="form.treeName"
                required
                maxlength="150"
                class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
                placeholder="e.g. Moyo Family"
              />
            </div>

            <div class="mt-4">
              <label class="mb-1 block text-sm font-medium">
                Description
              </label>
              <textarea
                v-model.trim="form.treeDescription"
                rows="3"
                maxlength="500"
                class="w-full rounded-lg border border-gray-300 px-3 py-2.5 outline-none focus:border-[#8A7057]"
                placeholder="Brief description of this family tree..."
              />
            </div>
          </div>

          <div
            v-if="error"
            class="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {{ error }}
          </div>

          <div
            v-if="success"
            class="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
          >
            {{ success }}
          </div>

          <div class="flex justify-end gap-3 pt-3">
            <button
              type="button"
              @click="closeModal"
              :disabled="saving"
              class="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              :disabled="saving"
              class="rounded-lg bg-[#6B4F35] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {{ saving ? 'Creating...' : 'Create Family Tree' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';

const emit = defineEmits<{
  created: []
}>()

const apiBase = 'https://localhost:44329'

const isOpen = ref(false)
const saving = ref(false)
const error = ref('')
const success = ref('')

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  treeName: '',
  treeDescription: ''
})

function resetForm() {
  form.firstName = ''
  form.lastName = ''
  form.email = ''
  form.phoneNumber = ''
  form.treeName = ''
  form.treeDescription = ''
  error.value = ''
  success.value = ''
}

function closeModal() {
  if (saving.value) return

  isOpen.value = false
  resetForm()
}

async function createTree() {
  error.value = ''
  success.value = ''

  if (!form.firstName || !form.lastName || !form.email || !form.treeName) {
    error.value = 'Please complete all required fields.'
    return
  }

  saving.value = true

  try {
    const response = await fetch(
      `${apiBase}/api/office-admin/suppliers/tree`,
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phoneNumber: form.phoneNumber || null,
          treeName: form.treeName,
          treeDescription: form.treeDescription || null
        })
      }
    )

    const data = await response.json().catch(() => null)

    if (!response.ok) {
      error.value =
        data?.message ||
        data?.title ||
        data?.errors
          ? JSON.stringify(data.errors || data.message || data.title)
          : `Could not create family tree (${response.status}).`

      return
    }

    success.value = 'Family tree created successfully.'

    emit('created')

    setTimeout(() => {
      isOpen.value = false
      resetForm()
    }, 700)
  } catch (err) {
    console.error('Create family tree error:', err)
    error.value =
      'Could not connect to the server. Check that the backend is running.'
  } finally {
    saving.value = false
  }
}
</script>
