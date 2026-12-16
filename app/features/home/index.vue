<template>
  <div class="min-h-screen flex flex-col bg-[#FFFDF9] text-[#2C211B]">
    <Navigation />

    <main class="flex-1 pt-20">
      <!-- Hero Section -->
      <section class="relative overflow-hidden border-b border-[#EFE2D3] bg-[#FAF5EC] py-16 sm:py-24">
        <UContainer class="max-w-6xl">
          <div class="grid items-center gap-12 lg:grid-cols-12">
            <div class="lg:col-span-7 space-y-6">
              <p class="inline-flex items-center gap-2 rounded-full border border-[#DFD2C0] bg-[#FFFDF9] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#A93815]">
                Private Family Heritage &amp; Genealogy
              </p>

              <h1 class="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#1E1612] leading-[1.08]">
                A home for your <span class="text-[#C84B16]">family’s story.</span>
              </h1>

              <p class="max-w-2xl text-base sm:text-lg text-[#4B3F38] leading-relaxed">
                Preserve handwritten trees, oral histories, clan lineages, and family memories in one structured, private digital archive built to be passed down across generations.
              </p>

              <div class="flex flex-wrap items-center gap-4 pt-2">
                <NuxtLink
                  to="/auth/signup"
                  class="inline-flex items-center justify-center gap-2 rounded-md bg-[#C84B16] hover:bg-[#ad3e10] transition-colors px-6 py-3.5 text-sm sm:text-base font-semibold text-white shadow-xs"
                >
                  <span>Start my free digital family tree</span>
                  <ArrowRight class="h-4 w-4" aria-hidden="true" />
                </NuxtLink>

                <NuxtLink
                  to="/digitise-family-tree"
                  class="inline-flex items-center justify-center rounded-md border border-[#D8CBB8] bg-white hover:bg-[#F8EFE4] transition-colors px-5 py-3.5 text-sm sm:text-base font-semibold text-[#2C211B]"
                >
                  Digitise my family tree document
                </NuxtLink>
              </div>
            </div>

            <div class="lg:col-span-5">
              <div class="relative rounded-2xl border border-[#E5D8C8] bg-white p-3 shadow-md">
                <img
                  src="/images/family-launch.webp"
                  width="1122"
                  height="1402"
                  fetchpriority="high"
                  alt="Three generations looking through a family photo album together"
                  class="w-full h-auto aspect-[4/4.3] rounded-xl object-cover bg-[#EFE2D3]"
                />
              </div>
            </div>
          </div>
        </UContainer>
      </section>

      <!-- Why I Built Family iDee / Our Mission -->
      <section id="mission" class="scroll-mt-24 border-b border-[#EFE2D3] bg-[#FFFDF9] py-16 sm:py-24">
        <UContainer class="max-w-5xl">
          <div class="grid gap-10 md:grid-cols-12 md:items-start">
            <div class="md:col-span-5 space-y-3">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#A93815]">
                Our Mission
              </p>
              <h2 class="font-serif text-3xl sm:text-4xl font-bold text-[#1E1612] leading-tight">
                Why I built Family iDee
              </h2>
            </div>

            <div class="md:col-span-7 space-y-5 text-base text-[#4B3F38] leading-relaxed">
              <p>
                Too many family histories live on fragile notebook pages, faded photocopies, or scattered voice notes held by a single elder—at risk of being lost whenever a folder is misplaced or a generation passes on.
              </p>
              <p>
                Family iDee was built to give families a calm, trustworthy place to capture lineages, clan names, kinship connections, and stories without clutter, ads, or surrendering ownership of their heritage.
              </p>
              <div class="grid gap-4 pt-2 sm:grid-cols-2">
                <div class="rounded-xl border border-[#E5D8C8] bg-[#FAF5EC] p-4">
                  <p class="font-serif text-base font-bold text-[#1E1612]">Private by default</p>
                  <p class="mt-1 text-sm text-[#5C4E42]">
                    Your tree stays within your invited family circle—never indexed or sold.
                  </p>
                </div>
                <div class="rounded-xl border border-[#E5D8C8] bg-[#FAF5EC] p-4">
                  <p class="font-serif text-base font-bold text-[#1E1612]">Built for real lineages</p>
                  <p class="mt-1 text-sm text-[#5C4E42]">
                    Structured for multi-generational branches, clan identities, and cultural context.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </UContainer>
      </section>

      <!-- How It Works -->
      <section class="border-b border-[#EFE2D3] bg-[#FAF5EC] py-16 sm:py-24">
        <UContainer class="max-w-6xl">
          <div class="max-w-2xl space-y-3">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#A93815]">
              How It Works
            </p>
            <h2 class="font-serif text-3xl sm:text-4xl font-bold text-[#1E1612]">
              From scattered notes to a living archive
            </h2>
          </div>

          <div class="mt-10 grid gap-6 md:grid-cols-3">
            <div class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-3">
              <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EBD9] font-serif text-base font-bold text-[#A93815]">
                1
              </span>
              <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                Start or upload your records
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                Begin building your tree directly online, or send us your paper charts, PDFs, or notebooks for careful digitisation.
              </p>
            </div>

            <div class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-3">
              <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EBD9] font-serif text-base font-bold text-[#A93815]">
                2
              </span>
              <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                Connect generations &amp; stories
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                Map parents, children, spouses, clans, and life milestones in a clear, navigable family structure.
              </p>
            </div>

            <div class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-3">
              <span class="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F5EBD9] font-serif text-base font-bold text-[#A93815]">
                3
              </span>
              <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                Preserve &amp; share with relatives
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                Invite family members to view, verify, and add missing branches—or order a keepsake print for gatherings.
              </p>
            </div>
          </div>
        </UContainer>
      </section>

      <!-- Family Tree Services -->
      <section id="services" class="scroll-mt-24 border-b border-[#EFE2D3] bg-[#FFFDF9] py-16 sm:py-24">
        <UContainer class="max-w-6xl">
          <div class="max-w-2xl space-y-3">
            <p class="text-xs font-semibold uppercase tracking-wider text-[#A93815]">
              Family Tree Services
            </p>
            <h2 class="font-serif text-3xl sm:text-4xl font-bold text-[#1E1612]">
              Choose how you want to preserve your lineage
            </h2>
          </div>

          <div class="mt-10 grid gap-6 lg:grid-cols-3">
            <!-- Service 1 -->
            <div class="flex flex-col justify-between rounded-2xl border border-[#E5D8C8] bg-[#FAF5EC] p-7">
              <div class="space-y-3">
                <div class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EBD9] text-[#A93815]">
                  <TreePine class="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                  Start my free digital family tree
                </h3>
                <p class="text-sm text-[#4B3F38] leading-relaxed">
                  Create your private workspace and add relatives, dates, clans, and family notes at your own pace.
                </p>
              </div>
              <div class="pt-6">
                <NuxtLink
                  to="/auth/signup"
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C84B16] hover:text-[#9c360d] transition-colors"
                >
                  <span>Create free account</span>
                  <ArrowRight class="h-4 w-4" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>

            <!-- Service 2 -->
            <div class="flex flex-col justify-between rounded-2xl border-2 border-[#C84B16] bg-white p-7 shadow-xs">
              <div class="space-y-3">
                <div class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8EFE4] text-[#C84B16]">
                  <FileText class="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                  Digitise my family tree document
                </h3>
                <p class="text-sm text-[#4B3F38] leading-relaxed">
                  Have a handwritten chart, book page, or Word/PDF document? Submit an enquiry and we will structure it into your digital tree.
                </p>
              </div>
              <div class="pt-6">
                <NuxtLink
                  to="/digitise-family-tree"
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C84B16] hover:text-[#9c360d] transition-colors"
                >
                  <span>Request digitisation</span>
                  <ArrowRight class="h-4 w-4" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>

            <!-- Service 3 -->
            <div class="flex flex-col justify-between rounded-2xl border border-[#E5D8C8] bg-[#FAF5EC] p-7">
              <div class="space-y-3">
                <div class="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EBD9] text-[#A93815]">
                  <Printer class="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 class="font-serif text-xl font-bold text-[#1E1612]">
                  Print my family tree
                </h3>
                <p class="text-sm text-[#4B3F38] leading-relaxed">
                  Turn your completed digital lineage into an archival-grade family poster for reunions, elders, or framing at home.
                </p>
              </div>
              <div class="pt-6">
                <NuxtLink
                  to="/sample-print"
                  class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C84B16] hover:text-[#9c360d] transition-colors"
                >
                  <span>View sample print</span>
                  <ArrowRight class="h-4 w-4" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>
          </div>
        </UContainer>
      </section>

      <!-- Resources -->
      <section id="resources" class="scroll-mt-24 bg-[#FAF5EC] py-16 sm:py-24">
        <UContainer class="max-w-6xl">
          <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div class="max-w-2xl space-y-3">
              <p class="text-xs font-semibold uppercase tracking-wider text-[#A93815]">
                Resources
              </p>
              <h2 class="font-serif text-3xl sm:text-4xl font-bold text-[#1E1612]">
                Guides for documenting your family history
              </h2>
            </div>
            <NuxtLink
              to="/resources"
              class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C84B16] hover:text-[#9c360d] transition-colors shrink-0"
            >
              <span>Browse all resources</span>
              <ArrowRight class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
          </div>

          <div class="mt-10 grid gap-6 md:grid-cols-3">
            <article class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-2.5">
              <p class="text-xs font-semibold uppercase tracking-wide text-[#7A6858]">
                Interview Guide
              </p>
              <h3 class="font-serif text-lg font-bold text-[#1E1612]">
                Questions to ask elders before stories fade
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                Thoughtful prompts covering childhood homes, migrations, clan praise names, and family turning points.
              </p>
            </article>

            <article class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-2.5">
              <p class="text-xs font-semibold uppercase tracking-wide text-[#7A6858]">
                Archival Tips
              </p>
              <h3 class="font-serif text-lg font-bold text-[#1E1612]">
                Preparing handwritten trees &amp; photos for digitisation
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                How to photograph, label, and organize paper records so names and relationships stay accurate.
              </p>
            </article>

            <article class="rounded-2xl border border-[#E5D8C8] bg-[#FFFDF9] p-6 space-y-2.5">
              <p class="text-xs font-semibold uppercase tracking-wide text-[#7A6858]">
                Lineage &amp; Heritage
              </p>
              <h3 class="font-serif text-lg font-bold text-[#1E1612]">
                Structuring clan names, totems, and extended branches
              </h3>
              <p class="text-sm text-[#4B3F38] leading-relaxed">
                Practical ways to record kinship terms and maternal/paternal lineages cleanly in one tree.
              </p>
            </article>
          </div>
        </UContainer>
      </section>
    </main>

    <Footer />
  </div>
</template>

<script setup lang="ts">
import { useSeoMeta } from '#imports'
import { ArrowRight, FileText, Printer, TreePine } from 'lucide-vue-next'

useSeoMeta({
  title: 'Family iDee | A digital home for your family history',
  description: 'Build a private family tree, digitise paper family records, and preserve your clan’s heritage with Family iDee.',
})
</script>