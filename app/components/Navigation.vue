<template>
  <header class="fixed top-0 left-0 w-full z-40 bg-[#FFFDF9]/95 backdrop-blur-xs border-b border-[#EFE2D3]">
    <UContainer class="py-4 flex justify-between items-center">
      <!-- Brand -->
      <NuxtLink
        v-if="!openMobileMenu"
        to="/"
        class="flex items-center"
        aria-label="Family iDee home"
      >
        <AppLogo decorative />
      </NuxtLink>

      <!-- Desktop Right Menu + Auth Actions -->
      <div class="hidden md:flex items-center gap-6">
        <UNavigationMenu
          :items="items"
          :ui="{
            link: 'text-[#2C211B] hover:text-[#C84B16] font-medium text-sm transition-colors',
            content: 'flex flex-col items-start min-w-64 p-2 bg-white border border-[#E5D8C8] rounded-lg shadow-md',
            childList: 'flex flex-col gap-1 w-full',
            childItem: 'w-full',
            childLink: 'w-full rounded-md px-3 py-2 text-sm text-[#2C211B] hover:bg-[#F8EFE4] hover:text-[#C84B16] transition-colors'
          }"
        />

        <div class="flex items-center gap-4">
          <NuxtLink
            to="/auth/login"
            class="text-sm font-semibold text-[#2C211B] hover:text-[#C84B16] transition-colors"
          >
            Log in
          </NuxtLink>

          <NuxtLink
            to="/auth/signup"
            class="inline-flex items-center justify-center rounded-md bg-[#C84B16] hover:bg-[#ad3e10] transition-colors px-4 py-2 text-sm font-semibold text-white shadow-2xs"
          >
            Create an account
          </NuxtLink>
        </div>
      </div>

      <!-- Mobile Hamburger Trigger -->
      <button
        v-if="!openMobileMenu"
        type="button"
        aria-label="Open menu"
        class="md:hidden p-1.5 text-[#2C211B] hover:text-[#C84B16]"
        @click="openMobileMenu = true"
      >
        <Menu :size="26" />
      </button>
    </UContainer>

    <!-- Mobile Drawer -->
    <div v-if="openMobileMenu" class="bg-[#FFFDF9] h-screen w-full md:hidden z-50 flex flex-col justify-between pb-10">
      <div>
        <div class="flex justify-between items-center px-5 py-4 border-b border-[#EFE2D3]">
          <NuxtLink to="/" aria-label="Family iDee home" @click="openMobileMenu = false">
            <AppLogo decorative />
          </NuxtLink>

          <button
            type="button"
            aria-label="Close menu"
            class="p-1.5 text-[#2C211B] hover:text-[#C84B16]"
            @click="openMobileMenu = false"
          >
            <X :size="28" />
          </button>
        </div>

        <UNavigationMenu
          :items="items"
          orientation="vertical"
          :ui="{
            link: 'text-[#2C211B] text-lg font-medium py-2',
            content: 'flex flex-col items-start pl-3',
            childList: 'flex w-full flex-col gap-1.5 border-l border-[#E5D8C8] pl-3 my-1',
            childItem: 'w-full',
            childLink: 'text-sm text-[#4B3F38] hover:text-[#C84B16] py-1.5 block'
          }"
          class="px-5 pt-4"
        />
      </div>

      <div class="w-full space-y-3 px-5">
        <UButton
          to="/auth/login"
          class="bg-white rounded-md py-3 border border-[#D8CBB8] text-[#2C211B] hover:bg-[#F8EFE4] text-base w-full justify-center flex"
          @click="openMobileMenu = false"
        >
          Log in
        </UButton>

        <UButton
          to="/auth/signup"
          class="bg-[#C84B16] hover:bg-[#ad3e10] rounded-md py-3 justify-center flex text-white text-base w-full"
          @click="openMobileMenu = false"
        >
          Create an account
        </UButton>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui';
import { Menu, X } from 'lucide-vue-next';
import { computed, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const openMobileMenu = ref<boolean>(false);

watch(
  () => route.fullPath,
  () => {
    openMobileMenu.value = false;
  }
);

const items = computed<NavigationMenuItem[]>(() => [
  {
    label: 'Family Tree Services',
    children: [
      {
        label: 'Digitise my family tree document',
        to: '/digitise-family-tree'
      },
      {
        label: 'Start my free digital family tree',
        to: '/auth/signup'
      },
      {
        label: 'Print my family tree (optional extra)',
        to: '/sample-print'
      }
    ]
  },
  {
    label: 'Resources',
    to: '/resources'
  },
  {
    label: 'About',
    to: '/about'
  }
]);
</script>