<template>
  <footer class="bg-[#2F1D13] text-[#E6D7C5] border-t border-[#3F291D]">
    <UContainer class="py-8 md:py-9">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <!-- Brand lockup & tagline -->
        <div>
          <NuxtLink to="/" class="inline-flex items-center gap-3 hover:opacity-95 transition-opacity">
            <span
              aria-hidden="true"
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#DFCEB6] text-[#5B5236] font-serif text-xl leading-none"
            >
              ✳
            </span>
            <span class="font-serif text-2xl font-bold tracking-tight leading-none">
              <span class="text-white">Family </span>
              <span class="text-[#C8643B]">iDee</span>
            </span>
          </NuxtLink>
          <p class="mt-2 text-xs sm:text-sm text-[#CFC0AE]">
            A digital home for your family history.
          </p>
        </div>

        <!-- Inline navigation links -->
        <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-x-7 gap-y-2 text-sm text-[#DFD1C0]">
          <NuxtLink to="/#mission" class="hover:text-white transition-colors">About</NuxtLink>
          <NuxtLink to="/#resources" class="hover:text-white transition-colors">Resources</NuxtLink>
          <NuxtLink to="/#services" class="hover:text-white transition-colors">Family Tree Services</NuxtLink>
        </nav>

        <!-- Right note -->
        <p class="text-xs text-[#A99886] md:text-right">
          Private design preview
        </p>
      </div>
    </UContainer>
  </footer>
</template>