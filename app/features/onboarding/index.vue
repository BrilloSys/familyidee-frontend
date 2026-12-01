<!-- <!-- <template>
  <div>
    <div v-if="step === 1" class="w-4/5">
      <p class="uppercase font-mono text-xs font-bold text-[#B8431A] mb-1">
        FOR FAMILIES IN ALL THEIR FORMS
      </p>

      <h1 class="text-6xl font-bold tracking-[-0.035em]">
        Carry your people <span class="text-[#B8431A] italic">Forward</span>.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55]">
        Family iDee is a private, beautifully kept family tree. Start with
        yourself, invite the storytellers, and let the names, totems and small
        things stay where they belong.
      </p>

      <div class="flex justify-start items-center mt-7">
        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white"
          @click="nextStep()"
        >
          Begin your tree
        </UButton>

        <UButton
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
        >
          Watch the 90-second tour
        </UButton>
      </div>
    </div>

    <div v-if="step === 2">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        What should we put on the first leaf?
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Use the name your family uses for you. You can add a different formal
        name on your profile later.
      </p>

      <div class="mt-10">
        <p class="text-xs font-semibold text-[#1F1A14] mb-1">Full Name</p>
        <UInput
          placeholder="John Maputla"
          class="w-full"
          :ui="{
            base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
            ring: 'ring-0',
            focus: 'ring-1 ring-[#B8431A]',
          }"
        />
      </div>

      <div class="mt-5 grid grid-cols-2 gap-5">
        <div>
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">Born in</p>
          <UInput
            placeholder="Johannesburg, South Africa"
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
            placeholder="1965"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
        </div>
      </div>

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <div v-if="step === 3" class="my-16">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        Choose your totem.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Inherited from a clan, or chosen for what you carry. It marks your line
        on the tree and shows up next to your name.
      </p>

      <div class="mt-5 grid grid-cols-4 gap-3">
        <div
          v-for="totem in totems"
          :key="totem.vernac"
          :class="[
            'rounded cursor-pointer flex flex-col items-center justify-center py-4',
            totem.clicked
              ? 'border-2 border-[#B8431A] bg-[#F5DCC9]'
              : 'border border-[#E2D7BD] bg-[#FFFCF6]',
          ]"
        >
          <img :src="`/images/totems/${totem.vernac}.svg`" class="w-10 h-10" />
          <p class="text-[#1F1A14] font-bold mt-2 text-xs">
            {{ totem.englishName }}
          </p>
          <p class="text-[10px] capitalize mt-1 text-[#6B5D43] italic">
            {{ totem.vernac }}
          </p>
        </div>
      </div>

      <div class="px-2.5 py-3.5 rounded bg-[#F5EEDF] my-4 text-xs">
        <span class="font-bold">Elephant · Ndlovu</span> — Memory, dignity.
      </div>

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <div v-if="step === 4">
      <h1 class="text-4xl font-bold tracking-[-0.035em]">
        You’re on the tree, Naledi.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/4">
        Your line is marked with the Tortoise. Next: add your parents — it only
        takes a name and a year.
      </p>

      <div class="flex justify-start items-center mt-7 gap-x-5">
        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white"
          @click="nextStep()"
        >
          Open my tree
        </UButton>

        <UButton
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-3xl hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold border border-[#C8B98F]"
        >
          Invite a parent
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const step = ref<number>(1);

type Totem = {
  englishName: string;
  vernac: string;
  clicked: boolean;
};

const totems: Totem[] = [
  {
    englishName: "Elephant",
    vernac: "ndlovu",
    clicked: true,
  },
  {
    englishName: "Crocodile",
    vernac: "ngwenya",
    clicked: false,
  },
  {
    englishName: "Lion",
    vernac: "iBhubesi",
    clicked: false,
  },
  {
    englishName: "Eagle",
    vernac: "uKhozi",
    clicked: false,
  },
  {
    englishName: "Leopard",
    vernac: "iNgwe",
    clicked: false,
  },
  {
    englishName: "Buffalo",
    vernac: "iNyathi",
    clicked: false,
  },
  {
    englishName: "Rhino",
    vernac: "uBhejane",
    clicked: false,
  },
  {
    englishName: "Antelope",
    vernac: "iMpala",
    clicked: false,
  },
  {
    englishName: "Tortoise",
    vernac: "uFudu",
    clicked: false,
  },
  {
    englishName: "Hippo",
    vernac: "iMvubu",
    clicked: false,
  },
  {
    englishName: "Zebra",
    vernac: "iDube",
    clicked: false,
  },
  {
    englishName: "Crane",
    vernac: "iNdwe",
    clicked: false,
  },
];

function nextStep(): void {
  if (step.value === 4) {
    router.push("/dashboard");

    return;
  }

  step.value++;
}

function prevStep(): void {
  step.value--;
}
</script> 



<template>
  <div>
    <div v-if="step === 1" class="w-4/5">
      <p class="uppercase font-mono text-xs font-bold text-[#B8431A] mb-1">
        FOR FAMILIES IN ALL THEIR FORMS
      </p>

      <h1 class="text-6xl font-bold tracking-[-0.035em]">
        Carry your people <span class="text-[#B8431A] italic">Forward</span>.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55]">
        Family iDee is a private, beautifully kept family tree. Start with
        yourself, invite the storytellers, and let the names, totems and small
        things stay where they belong.
      </p>

      <div class="flex justify-start items-center mt-7">
        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="nextStep()"
        >
          Begin your tree
        </UButton>

        <UButton
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
        >
          Watch the 90-second tour
        </UButton>
      </div>
    </div>

    <!-- STEP 2 -
    <div v-if="step === 2">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        What should we put on the first leaf?
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Use the name your family uses for you. You can add a different formal
        name on your profile later.
      </p>

      <div class="mt-10">
        <p class="text-xs font-semibold text-[#1F1A14] mb-1">Full Name</p>
        <UInput
          v-model="onboardingForm.fullName"
          placeholder="John Maputla"
          class="w-full"
          :ui="{
            base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
            ring: 'ring-0',
            focus: 'ring-1 ring-[#B8431A]',
          }"
        />
      </div>

      <div class="mt-5 grid grid-cols-2 gap-5">
        <div>
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">Born in</p>
          <UInput
            v-model="onboardingForm.bornIn"
            placeholder="Johannesburg, South Africa"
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
            v-model="onboardingForm.birthYear"
            type="number"
            placeholder="1965"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
        </div>
      </div>

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          :disabled="!onboardingForm.fullName.trim()"
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer disabled:opacity-50"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <!-- STEP 3: TOTEM SELECTION + CUSTOM TOTEM 
    <div v-if="step === 3" class="my-16">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        Choose your totem.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Inherited from a clan, or chosen for what you carry. It marks your line
        on the tree and shows up next to your name.
      </p>

      <!-- Totems Grid 
      <div class="mt-5 grid grid-cols-4 gap-3">
        <div
          v-for="totem in totems"
          :key="totem.vernac"
          @click="selectTotem(totem)"
          :class="[
            'rounded cursor-pointer flex flex-col items-center justify-center py-4 px-2 transition-colors',
            selectedTotem?.vernac === totem.vernac
              ? 'border-2 border-[#B8431A] bg-[#F5DCC9]'
              : 'border border-[#E2D7BD] bg-[#FFFCF6] hover:border-[#C8B98F]',
          ]"
        >
          <img
            v-if="!totem.isCustom"
            :src="`/images/totems/${totem.vernac}.svg`"
            class="w-10 h-10"
            :alt="totem.englishName"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-[#F5EEDF] border border-[#C8B98F] flex items-center justify-center text-[#B8431A]"
          >
            <Bird :size="20" />
          </div>

          <p class="text-[#1F1A14] font-bold mt-2 text-xs text-center">
            {{ totem.englishName }}
          </p>
          <p class="text-[10px] capitalize mt-1 text-[#6B5D43] italic text-center">
            {{ totem.vernac }}
          </p>

      <!-- Selected Totem Banner 
      <div
        v-if="selectedTotem"
        class="px-3.5 py-3.5 rounded bg-[#F5EEDF] my-4 text-xs text-[#1F1A14]"
      >
        <span class="font-bold">
          {{ selectedTotem.englishName }} · {{ selectedTotem.vernac }}
        </span>
        <span v-if="selectedTotem.meaning">
          — {{ selectedTotem.meaning }}
        </span>
      </div>

      <!-- Custom Totem Section 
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
            {{ showCustomTotemForm ? "Cancel" : "+ Add your totem" }}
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
              v-model="customTotem.vernac"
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
              class="bg-[#B8431A] hover:bg-[#cf4209] text-white text-xs rounded-full px-4 self-end cursor-pointer"
            >
              Add
            </UButton>
          </div>
        </form>
      </div>

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <!-- STEP 4 
    <div v-if="step === 4">
      <h1 class="text-4xl font-bold tracking-[-0.035em]">
        You’re on the tree, {{ firstNameDisplay }}.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/4">
        Your line is marked with the
        <span class="font-semibold text-[#1F1A14]">
          {{ selectedTotem?.englishName || selectedTotem?.vernac || "selected totem" }}
        </span>.
        Next: add your parents — it only takes a name and a year.
      </p>

      <div class="flex justify-start items-center mt-7 gap-x-5">
        <UButton
          :loading="isSubmitting"
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="completeOnboarding('/dashboard')"
        >
          Open my tree
        </UButton>

        <UButton
          :loading="isSubmitting"
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-3xl hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold border border-[#C8B98F]"
          @click="completeOnboarding('/dashboard/invites')"
        >
          Invite a parent
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { Bird } from "lucide-vue-next";

const router = useRouter();
const step = ref<number>(1);
const isSubmitting = ref(false);

type Totem = {
  englishName: string;
  vernac: string;
  meaning?: string;
  isCustom?: boolean;
};

const onboardingForm = ref({
  fullName: "",
  bornIn: "",
  birthYear: "",
});

const totems = ref<Totem[]>([
  { englishName: "Elephant", vernac: "ndlovu", meaning: "Memory, dignity." },
  { englishName: "Crocodile", vernac: "ngwenya", meaning: "Patience, endurance." },
  { englishName: "Lion", vernac: "iBhubesi", meaning: "Courage, leadership." },
  { englishName: "Eagle", vernac: "uKhozi", meaning: "Vision, clarity." },
  { englishName: "Leopard", vernac: "iNgwe", meaning: "Grace, resilience." },
  { englishName: "Buffalo", vernac: "iNyathi", meaning: "Strength, unity." },
  { englishName: "Rhino", vernac: "uBhejane", meaning: "Steadfastness, protection." },
  { englishName: "Antelope", vernac: "iMpala", meaning: "Agility, vigilance." },
  { englishName: "Tortoise", vernac: "uFudu", meaning: "Wisdom, longevity." },
  { englishName: "Hippo", vernac: "iMvubu", meaning: "Groundedness, family bond." },
  { englishName: "Zebra", vernac: "iDube", meaning: "Identity, harmony." },
  { englishName: "Crane", vernac: "iNdwe", meaning: "Honour, peace." },
]);

  const selectedTotem = ref<Totem | undefined>(totems.value[0]);

const showCustomTotemForm = ref(false);
const customTotem = ref({
  vernac: "",
  englishName: "",
  meaning: "",
});

const firstNameDisplay = computed(() => {
  const first = onboardingForm.value.fullName.trim().split(/\s+/)[0];
  return first || "Friend";
});

function selectTotem(totem: Totem): void {
  selectedTotem.value = totem;
}

function handleAddCustomTotem(): void {
  const vernac = customTotem.value.vernac.trim();
  if (!vernac) return;

  const englishName = customTotem.value.englishName.trim() || vernac;
  const meaning = customTotem.value.meaning.trim() || "Custom family totem.";

  const existing = totems.value.find(
    (t) => t.vernac.toLowerCase() === vernac.toLowerCase()
  );

  if (existing) {
    selectedTotem.value = existing;
  } else {
    const newTotem: Totem = {
      englishName,
      vernac,
      meaning,
      isCustom: true,
    };
    totems.value.push(newTotem);
    selectedTotem.value = newTotem;
  }

  customTotem.value = { vernac: "", englishName: "", meaning: "" };
  showCustomTotemForm.value = false;
}

function nextStep(): void {
  if (step.value === 4) {
    completeOnboarding("/dashboard");
    return;
  }
  step.value++;
}

function prevStep(): void {
  if (step.value > 1) step.value--;
}

async function completeOnboarding(redirectPath: string): Promise<void> {
  isSubmitting.value = true;
  try {
    // Optional: send onboarding data to your .NET endpoint if available
    // const [firstName, ...rest] = onboardingForm.value.fullName.trim().split(/\s+/);
    // await $fetch('/api/onboarding', {
    //   method: 'POST',
    //   credentials: 'include',
    //   body: {
    //     firstName,
    //     lastName: rest.join(' '),
    //     birthPlace: onboardingForm.value.bornIn || null,
    //     birthYear: onboardingForm.value.birthYear ? Number(onboardingForm.value.birthYear) : null,
    //     totem: selectedTotem.value?.vernac ?? null,
    //   },
    // });

    await router.push(redirectPath);
  } finally {
    isSubmitting.value = false;
  }
}
</script> -->


<template>
  <div>
    <!-- STEP 1 -->
    <div v-if="step === 1" class="w-4/5">
      <p class="uppercase font-mono text-xs font-bold text-[#B8431A] mb-1">
        FOR FAMILIES IN ALL THEIR FORMS
      </p>

      <h1 class="text-6xl font-bold tracking-[-0.035em]">
        Carry your people <span class="text-[#B8431A] italic">Forward</span>.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55]">
        Family iDee is a private, beautifully kept family tree. Start with
        yourself, invite the storytellers, and let the names, totems and small
        things stay where they belong.
      </p>

      <div class="flex justify-start items-center mt-7">
        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="nextStep()"
        >
          Begin your tree
        </UButton>

        <UButton
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
        >
          Watch the 90-second tour
        </UButton>
      </div>
    </div>

    <!-- STEP 2 -->
    <div v-if="step === 2">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        What should we put on the first leaf?
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Use the name your family uses for you. You can add a different formal
        name on your profile later.
      </p>

      <div class="mt-10">
        <p class="text-xs font-semibold text-[#1F1A14] mb-1">Full Name</p>
        <UInput
          v-model="onboardingForm.fullName"
          placeholder="John Maputla"
          class="w-full"
          :ui="{
            base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
            ring: 'ring-0',
            focus: 'ring-1 ring-[#B8431A]',
          }"
        />
      </div>

      <div class="mt-5 grid grid-cols-2 gap-5">
        <div>
          <p class="text-xs font-semibold text-[#1F1A14] mb-1">Born in</p>
          <UInput
            v-model="onboardingForm.bornIn"
            placeholder="Johannesburg, South Africa"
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
            v-model="onboardingForm.birthYear"
            type="number"
            placeholder="1965"
            class="w-full"
            :ui="{
              base: 'rounded text-sm text-[#1F1A14] bg-[#FBF6EE] border-[1px] border-[#C8B98F] px-5',
              ring: 'ring-0',
              focus: 'ring-1 ring-[#B8431A]',
            }"
          />
        </div>
      </div>

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          :disabled="!onboardingForm.fullName.trim()"
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer disabled:opacity-50"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <!-- STEP 3: TOTEM SELECTION + CUSTOM TOTEM -->
    <div v-if="step === 3" class="my-16">
      <h1 class="text-4xl font-bold tracking-[-0.035em] w-3/5">
        Choose your totem.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/5">
        Inherited from a clan, or chosen for what you carry. It marks your line
        on the tree and shows up next to your name.
      </p>

      <!-- Totems Grid -->
      <div class="mt-5 grid grid-cols-4 gap-3">
        <div
          v-for="totem in totems"
          :key="totem.vernac"
          @click="selectTotem(totem)"
          :class="[
            'rounded cursor-pointer flex flex-col items-center justify-center py-4 px-2 transition-colors',
            selectedTotem?.vernac === totem.vernac
              ? 'border-2 border-[#B8431A] bg-[#F5DCC9]'
              : 'border border-[#E2D7BD] bg-[#FFFCF6] hover:border-[#C8B98F]',
          ]"
        >
          <img
            v-if="!totem.isCustom"
            :src="`/images/totems/${totem.vernac}.svg`"
            class="w-10 h-10"
            :alt="totem.englishName"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-[#F5EEDF] border border-[#C8B98F] flex items-center justify-center text-[#B8431A]"
          >
            <Bird :size="20" />
          </div>

          <p class="text-[#1F1A14] font-bold mt-2 text-xs text-center">
            {{ totem.englishName }}
          </p>
          <p class="text-[10px] capitalize mt-1 text-[#6B5D43] italic text-center">
            {{ totem.vernac }}
          </p>
        </div>
      </div>

      <!-- Selected Totem Banner -->
      <div
        v-if="selectedTotem"
        class="px-3.5 py-3.5 rounded bg-[#F5EEDF] my-4 text-xs text-[#1F1A14]"
      >
        <span class="font-bold">
          {{ selectedTotem.englishName }} · {{ selectedTotem.vernac }}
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
            {{ showCustomTotemForm ? "Cancel" : "+ Add your totem" }}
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
              v-model="customTotem.vernac"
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

      <div class="flex justify-between items-center mt-7">
        <UButton
          class="bg-transparent flex justify-center p-3 text-sm rounded-md hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold"
          @click="prevStep()"
        >
          Back
        </UButton>

        <UButton
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="nextStep()"
        >
          Continue
        </UButton>
      </div>
    </div>

    <!-- STEP 4 -->
    <div v-if="step === 4">
      <h1 class="text-4xl font-bold tracking-[-0.035em]">
        You’re on the tree, {{ firstNameDisplay }}.
      </h1>

      <p class="mt-5 text-[#6B5D43] leading-[1.55] w-3/4">
        Your line is marked with the
        <span class="font-semibold text-[#1F1A14]">
          {{ selectedTotem?.englishName || selectedTotem?.vernac || "selected totem" }}
        </span>.
        Next: add your parents — it only takes a name and a year.
      </p>

      <p v-if="errorMessage" class="text-xs text-red-600 mt-3">
        {{ errorMessage }}
      </p>

      <div class="flex justify-start items-center mt-7 gap-x-5">
        <UButton
          :loading="isSubmitting"
          class="bg-[#B8431A] text-sm flex justify-center py-3 px-7.5 rounded-3xl hover:bg-[#cf4209] text-white cursor-pointer"
          @click="completeOnboarding('/dashboard')"
        >
          Open my tree
        </UButton>

        <UButton
          :loading="isSubmitting"
          class="bg-transparent flex justify-center py-3 px-7.5 text-sm rounded-3xl hover:bg-transparent hover:cursor-pointer text-[#414651] font-semibold border border-[#C8B98F]"
          @click="completeOnboarding('/dashboard/invites')"
        >
          Invite a parent
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { Bird } from "lucide-vue-next";

const router = useRouter();
const step = ref<number>(1);
const isSubmitting = ref(false);
const isSavingCustomTotem = ref(false);
const errorMessage = ref("");

type Totem = {
  id?: string;
  englishName: string;
  vernac: string;
  meaning?: string;
  isCustom?: boolean;
};

const onboardingForm = ref({
  fullName: "",
  bornIn: "",
  birthYear: "",
});

const defaultTotems: Totem[] = [
  { englishName: "Elephant", vernac: "ndlovu", meaning: "Memory, dignity." },
  { englishName: "Crocodile", vernac: "ngwenya", meaning: "Patience, endurance." },
  { englishName: "Lion", vernac: "iBhubesi", meaning: "Courage, leadership." },
  { englishName: "Eagle", vernac: "uKhozi", meaning: "Vision, clarity." },
  { englishName: "Leopard", vernac: "iNgwe", meaning: "Grace, resilience." },
  { englishName: "Buffalo", vernac: "iNyathi", meaning: "Strength, unity." },
  { englishName: "Rhino", vernac: "uBhejane", meaning: "Steadfastness, protection." },
  { englishName: "Antelope", vernac: "iMpala", meaning: "Agility, vigilance." },
  { englishName: "Tortoise", vernac: "uFudu", meaning: "Wisdom, longevity." },
  { englishName: "Hippo", vernac: "iMvubu", meaning: "Groundedness, family bond." },
  { englishName: "Zebra", vernac: "iDube", meaning: "Identity, harmony." },
  { englishName: "Crane", vernac: "iNdwe", meaning: "Honour, peace." },
];

const totems = ref<Totem[]>([...defaultTotems]);
const selectedTotem = ref<Totem | undefined>(totems.value[0]);

const showCustomTotemForm = ref(false);
const customTotem = ref({
  vernac: "",
  englishName: "",
  meaning: "",
});

const firstNameDisplay = computed(() => {
  const first = onboardingForm.value.fullName.trim().split(/\s+/)[0];
  return first || "Friend";
});

async function loadTotems(): Promise<void> {
  try {
    const apiTotems = await $fetch<Totem[]>("/api/totems", {
      credentials: "include",
    });
    if (apiTotems && apiTotems.length > 0) {
      totems.value = apiTotems;
      selectedTotem.value = apiTotems[0];
    }
  } catch {
    // Keep fallback defaultTotems if API isn't reachable yet
  }
}

function selectTotem(totem: Totem): void {
  selectedTotem.value = totem;
}

async function handleAddCustomTotem(): Promise<void> {
  const vernac = customTotem.value.vernac.trim();
  if (!vernac) return;

  const englishName = customTotem.value.englishName.trim() || vernac;
  const meaning = customTotem.value.meaning.trim() || "Custom family totem.";

  const existing = totems.value.find(
    (t) => t.vernac.toLowerCase() === vernac.toLowerCase()
  );

  if (existing) {
    selectedTotem.value = existing;
    customTotem.value = { vernac: "", englishName: "", meaning: "" };
    showCustomTotemForm.value = false;
    return;
  }

  isSavingCustomTotem.value = true;
  try {
    const created = await $fetch<Totem>("/api/totems", {
      method: "POST",
      credentials: "include",
      body: {
        vernacularName: vernac,
        englishName,
        meaning,
      },
    });

    totems.value.push(created);
    selectedTotem.value = created;
  } catch {
    const localTotem: Totem = {
      englishName,
      vernac,
      meaning,
      isCustom: true,
    };
    totems.value.push(localTotem);
    selectedTotem.value = localTotem;
  } finally {
    isSavingCustomTotem.value = false;
    customTotem.value = { vernac: "", englishName: "", meaning: "" };
    showCustomTotemForm.value = false;
  }
}

function nextStep(): void {
  if (step.value === 4) {
    completeOnboarding("/dashboard");
    return;
  }
  step.value++;
}

function prevStep(): void {
  if (step.value > 1) step.value--;
}


async function completeOnboarding(redirectPath: string): Promise<void> {
  isSubmitting.value = true;
  errorMessage.value = "";
  try {
    const vernac =
  selectedTotem.value?.vernac ??
  (selectedTotem.value as any)?.vernacularName ??
  null;
    await $fetch("/api/totems/onboarding", {
      method: "POST",
      credentials: "include",
      body: {
        fullName: onboardingForm.value.fullName.trim(),
        bornIn: onboardingForm.value.bornIn.trim() || null,
        birthYear: onboardingForm.value.birthYear
          ? Number(onboardingForm.value.birthYear)
          : null,
        totemId: selectedTotem.value?.id ?? null,
        totemKey: vernac,
        customVernacularName: selectedTotem.value?.isCustom ? vernac : null,
        customEnglishName: selectedTotem.value?.isCustom
          ? selectedTotem.value.englishName
          : null,
        customMeaning: selectedTotem.value?.isCustom
          ? selectedTotem.value.meaning
          : null,
      },
    });

    await router.push(redirectPath);
  } catch (err: any) {
    errorMessage.value =
      err?.data?.message || err?.message || "Could not save your onboarding details.";
  } finally {
    isSubmitting.value = false;
  }
}

// async function completeOnboarding(redirectPath: string): Promise<void> {
//   isSubmitting.value = true;
//   errorMessage.value = "";
//   try {
//     await $fetch("/api/totems/onboarding", {
//       method: "POST",
//       credentials: "include",
//       body: {
//         fullName: onboardingForm.value.fullName.trim(),
//         bornIn: onboardingForm.value.bornIn.trim() || null,
//         birthYear: onboardingForm.value.birthYear
//           ? Number(onboardingForm.value.birthYear)
//           : null,
//         totemId: selectedTotem.value?.id ?? null,
//         totemKey: selectedTotem.value?.vernac ?? null,
//         customVernacularName: selectedTotem.value?.isCustom
//           ? selectedTotem.value.vernac
//           : null,
//         customEnglishName: selectedTotem.value?.isCustom
//           ? selectedTotem.value.englishName
//           : null,
//         customMeaning: selectedTotem.value?.isCustom
//           ? selectedTotem.value.meaning
//           : null,
//       },
//     });

//     await router.push(redirectPath);
//   } catch (err: any) {
//     errorMessage.value =
//       err?.data?.message || err?.message || "Could not save your onboarding details.";
//   } finally {
//     isSubmitting.value = false;
//   }
// }

onMounted(() => {
  loadTotems();
});
</script>