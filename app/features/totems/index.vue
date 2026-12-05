<template>
  <div class="w-full p-5">
    <p v-if="loading" class="text-xs text-[#6B5D43]">Loading totems...</p>
    <p v-else-if="errorMsg" class="text-xs text-[#B8431A]">{{ errorMsg }}</p>

    <!-- Totem Grid -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
      <button
        v-for="totem in totems"
        :key="totem.key"
        type="button"
        class="text-left p-3 rounded border transition cursor-pointer"
        :class="
          selectedKey === totem.key
            ? 'border-[#B8431A] bg-[#F5EEDF] text-[#1F1A14]'
            : 'border-[#E2D7BD] bg-[#FFFCF6] text-[#1F1A14] hover:border-[#C8B98F]'
        "
        @click="selectTotem(totem)"
      >
        <div class="text-xs font-bold">
          {{ totem.englishName }} · {{ totem.vernacularName || totem.key }}
        </div>
        <div v-if="totem.meaning" class="text-[11px] text-[#6B5D43] mt-0.5">
          {{ totem.meaning }}
        </div>
      </button>
    </div>

    <!-- Selected Totem Banner -->
    <div
      v-if="selectedTotem"
      class="px-3.5 py-3.5 rounded bg-[#F5EEDF] my-4 text-xs text-[#1F1A14]"
    >
      <span class="font-bold">
        {{ selectedTotem.englishName }} · {{ selectedTotem.vernacularName || selectedTotem.key }}
      </span>
      <span v-if="selectedTotem.meaning">
        — {{ selectedTotem.meaning }}
      </span>
    </div>

    <!-- Custom Totem Section -->
    <div class="mt-4 border border-[#E2D7BD] rounded bg-[#FFFCF6] p-3.5">
      <div class="flex items-center justify-between">
        <p class="text-xs text-[#6B5D43]">
          Don’t see your clan totem listed above?
        </p>
        <button
          type="button"
          class="text-xs font-semibold text-[#B8431A] hover:underline cursor-pointer"
          @click="showCustomTotemForm = !showCustomTotemForm"
        >
          {{ showCustomTotemForm ? 'Cancel' : '+ Add your totem' }}
        </button>
      </div>

      <form
        v-if="showCustomTotemForm"
        @submit.prevent="handleAddCustomTotem"
        class="mt-3 pt-3 border-t border-[#E2D7BD] grid grid-cols-1 md:grid-cols-3 gap-2.5 items-end"
      >
        <div>
          <label class="text-[11px] font-semibold text-[#1F1A14] block mb-1">
            Clan / Vernacular name *
          </label>
          <UInput
            v-model="customTotem.vernacularName"
            placeholder="e.g. Mokoena / iNdlovu"
            required
            class="w-full"
            :ui="{
              base: 'rounded text-xs text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F]',
            }"
          />
        </div>

        <div>
          <label class="text-[11px] font-semibold text-[#1F1A14] block mb-1">
            English name (optional)
          </label>
          <UInput
            v-model="customTotem.englishName"
            placeholder="e.g. Crocodile"
            class="w-full"
            :ui="{
              base: 'rounded text-xs text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F]',
            }"
          />
        </div>

        <div class="flex gap-2">
          <div class="flex-1">
            <label class="text-[11px] font-semibold text-[#1F1A14] block mb-1">
              Meaning (optional)
            </label>
            <UInput
              v-model="customTotem.meaning"
              placeholder="e.g. Wisdom & strength"
              class="w-full"
              :ui="{
                base: 'rounded text-xs text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F]',
              }"
            />
          </div>

          <UButton
            type="submit"
            :loading="isSavingCustomTotem"
            class="bg-[#B8431A] hover:bg-[#cf4209] text-white text-xs rounded-full px-4 self-end cursor-pointer"
          >
            Add
          </UButton>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

export interface TotemOption {
  id?: string | null
  key: string
  vernacularName?: string
  englishName: string
  meaning?: string | null
}

const props = defineProps<{
  modelValue: string | null
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | null]
  'select-totem': [totem: TotemOption]
}>()

const totems = ref<TotemOption[]>([])
const loading = ref(false)
const errorMsg = ref<string | null>(null)
const selectedKey = ref<string | null>(props.modelValue)

const showCustomTotemForm = ref(false)
const isSavingCustomTotem = ref(false)
const customTotem = ref({
  vernacularName: '',
  englishName: '',
  meaning: '',
})

watch(
  () => props.modelValue,
  (val) => {
    selectedKey.value = val
  }
)

const selectedTotem = computed(
  () => totems.value.find((t) => t.key === selectedKey.value) ?? null
)

function selectTotem(totem: TotemOption) {
  selectedKey.value = totem.key
  emit('update:modelValue', totem.key)
  emit('select-totem', totem)
}

async function loadTotems() {
  loading.value = true
  errorMsg.value = null
  try {
    const res = await fetch('/api/totems', { credentials: 'include' })
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`)
    }
    const data = await res.json()
    const rawList = Array.isArray(data) ? data : (data.items ?? [])
    totems.value = rawList.map((item: any, idx: number) => ({
      id: item.id ?? item.Id ?? null,
      key:
        item.key ??
        item.Key ??
        (item.vernacularName ?? item.VernacularName ?? `totem-${idx}`)
          .toString()
          .trim()
          .toLowerCase(),
      vernacularName: item.vernacularName ?? item.VernacularName ?? '',
      englishName: item.englishName ?? item.EnglishName ?? '',
      meaning: item.meaning ?? item.Meaning ?? null,
    }))
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Could not load totems'
  } finally {
    loading.value = false
  }
}

async function handleAddCustomTotem() {
  const vernac = customTotem.value.vernacularName.trim()
  if (!vernac) return

  isSavingCustomTotem.value = true
  errorMsg.value = null

  try {
    const res = await fetch('/api/totems', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vernacularName: vernac,
        englishName: customTotem.value.englishName.trim() || vernac,
        meaning: customTotem.value.meaning.trim() || null,
      }),
    })

    if (!res.ok) {
      throw new Error(`Could not save custom totem (${res.status})`)
    }

    const created = await res.json()
    const newOption: TotemOption = {
      id: created.id ?? created.Id ?? null,
      key:
        created.key ??
        created.Key ??
        (created.vernacularName ?? created.VernacularName ?? vernac)
          .toString()
          .trim()
          .toLowerCase(),
      vernacularName: created.vernacularName ?? created.VernacularName ?? vernac,
      englishName:
        created.englishName ??
        created.EnglishName ??
        (customTotem.value.englishName.trim() || vernac),
      meaning: created.meaning ?? created.Meaning ?? (customTotem.value.meaning.trim() || null),
    }

    totems.value.push(newOption)
    selectTotem(newOption)

    customTotem.value = { vernacularName: '', englishName: '', meaning: '' }
    showCustomTotemForm.value = false
  } catch (err) {
    errorMsg.value = err instanceof Error ? err.message : 'Could not save custom totem'
  } finally {
    isSavingCustomTotem.value = false
  }
}

onMounted(() => {
  loadTotems()
})
</script>