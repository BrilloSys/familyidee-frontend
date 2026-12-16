<template>
  <div class="min-h-screen bg-[#F5EBD9] text-[#261D17] flex flex-col">
    <Navigation />

    <main class="flex-1 pt-24 pb-16 md:pt-28 md:pb-20">
      <UContainer>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <!-- Left Column: Service Overview & What Happens Next -->
          <div class="lg:col-span-6 pt-2">
            <NuxtLink
              to="/#services"
              class="inline-flex items-center text-sm font-medium text-[#A93815] hover:text-[#8f2e10] transition-colors"
            >
              Back to services
            </NuxtLink>

            <p class="mt-6 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#7A6B5D]">
              FAMILY TREE SERVICES
            </p>

            <h1 class="mt-3 font-serif text-4xl sm:text-5xl font-bold tracking-tight text-[#1E1612] leading-[1.08]">
              Digitise my family tree document
            </h1>

            <p class="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[#4E4036]">
              Have an existing family record? Tell us a little about your document. The team can review it and agree the scope and quote with you before work begins.
            </p>

            <div class="mt-8 max-w-xl rounded-xl border border-[#E5D7C3] bg-[#EDE0CA] p-6">
              <h2 class="font-serif text-lg font-bold text-[#1E1612]">
                What happens next
              </h2>
              <ol class="mt-3 space-y-2 text-sm leading-relaxed text-[#4E4036]">
                <li>1. Send an initial enquiry.</li>
                <li>2. Agree how the document will be reviewed.</li>
                <li>3. Confirm the scope and quote before digitisation.</li>
              </ol>
            </div>
          </div>

          <!-- Right Column: Enquiry Form Card -->
          <div class="lg:col-span-6">
            <div class="rounded-2xl border border-[#E5D7C3] bg-[#FFFDF9] p-6 sm:p-8 shadow-xs">
              <h2 class="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1612] leading-snug">
                Enquire about digitisation
              </h2>

              <div class="mt-4 rounded-lg bg-[#F5EBD9] px-4 py-3 text-xs sm:text-sm text-[#5C4E42] leading-relaxed">
                Design preview only. Use fictional details; this form is not connected to the live service.
              </div>

              <form @submit.prevent="handleSubmit" class="mt-6 space-y-5">
                <div>
                  <label for="enquiry-name" class="block text-sm font-semibold text-[#261D17]">
                    Your name
                  </label>
                  <input
                    id="enquiry-name"
                    v-model="form.name"
                    type="text"
                    required
                    class="mt-1.5 w-full rounded-lg border border-[#D8C7B2] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] placeholder-[#8C7B6B] focus:border-[#A93815] focus:outline-none"
                  />
                </div>

                <div>
                  <label for="enquiry-email" class="block text-sm font-semibold text-[#261D17]">
                    Email address
                  </label>
                  <input
                    id="enquiry-email"
                    v-model="form.email"
                    type="email"
                    required
                    class="mt-1.5 w-full rounded-lg border border-[#D8C7B2] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] placeholder-[#8C7B6B] focus:border-[#A93815] focus:outline-none"
                  />
                </div>

                <div>
                  <label for="enquiry-notes" class="block text-sm font-semibold text-[#261D17]">
                    Tell us about your document (optional)
                  </label>
                  <textarea
                    id="enquiry-notes"
                    v-model="form.notes"
                    rows="4"
                    placeholder="e.g. a handwritten family tree covering three generations"
                    class="mt-1.5 w-full rounded-lg border border-[#D8C7B2] bg-white px-3.5 py-2.5 text-sm text-[#1E1612] placeholder-[#8C7B6B] focus:border-[#A93815] focus:outline-none resize-y"
                  />
                </div>

                <label class="flex items-start gap-2.5 text-xs sm:text-sm text-[#4E4036] cursor-pointer">
                  <input
                    v-model="form.privacyAccepted"
                    type="checkbox"
                    required
                    class="mt-0.5 h-4 w-4 rounded border-[#CBB9A3] text-[#A93815] focus:ring-[#A93815]"
                  />
                  <span>
                    I have read the
                    <NuxtLink to="/privacy" class="underline underline-offset-2 text-[#261D17] hover:text-[#A93815]">
                      privacy information
                    </NuxtLink>
                    for this preview.
                  </span>
                </label>

                <div
                  v-if="submitted"
                  class="rounded-lg border border-[#D8C7B2] bg-[#F5EBD9] px-4 py-3 text-sm text-[#261D17]"
                >
                  Preview enquiry recorded—this design preview is not connected to the live service.
                </div>

                <button
                  type="submit"
                  class="w-full inline-flex items-center justify-center rounded-md bg-[#A93815] hover:bg-[#8f2e10] transition-colors px-6 py-3 text-sm font-semibold text-white cursor-pointer"
                >
                  Send enquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </UContainer>
    </main>

    <Footer />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import Footer from '~/components/Footer.vue';

const form = reactive({
  name: '',
  email: '',
  notes: '',
  privacyAccepted: false
});

const submitted = ref(false);

function handleSubmit() {
  submitted.value = true;
}
</script>