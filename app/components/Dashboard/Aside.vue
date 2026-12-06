
<template>
    <div class="w-0 shrink-0 lg:w-64">
        <!-- Mobile menu button -->
        <button
            type="button"
            class="fixed top-4 left-4 z-[60] flex h-11 w-11 items-center justify-center rounded-lg border border-[#E2D7BD] bg-[#FBF6EE] text-[#1F1A14] shadow-sm lg:hidden"
            aria-label="Toggle navigation menu"
            :aria-expanded="isMobileMenuOpen"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
        >
            <X v-if="isMobileMenuOpen" :size="22" />
            <Menu v-else :size="22" />
        </button>

        <!-- Mobile backdrop -->
        <div
            v-if="isMobileMenuOpen"
            class="fixed inset-0 z-40 bg-black/40 lg:hidden"
            @click="isMobileMenuOpen = false"
        />

        <!-- Sidebar -->
        <aside
            :class="[
                'fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(85vw,18rem)] flex-col border-r border-[#E2D7BD] bg-[#F4EBD5] transition-transform duration-300 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-64 lg:translate-x-0',
                isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            ]"
        >
            <!-- Scrollable navigation -->
            <div class="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 pt-5 pb-6">

                <NuxtLink
                    to="/"
                    class="flex h-14 w-full items-center justify-center"
                    @click="closeMobileMenu"
                >
                    <img
                        src="/images/fam-id-logo.png"
                        alt="Family iDee"
                        class="h-full w-3/4 object-contain"
                    />
                </NuxtLink>

                <!-- Search -->
                <UInput
                    v-model="searchQuery"
                    class="mt-7 mb-5 w-full"
                    icon="i-lucide-search"
                    size="md"
                    variant="outline"
                    placeholder="Search family..."
                    :ui="{
                        base: 'bg-[#FBF6EE] text-[#9B8B6A] border-[#E2D7BD] h-10 w-full'
                    }"
                />

                <!-- Main navigation -->
                <nav class="space-y-2 text-[15px] font-bold text-[#1F1A14]">

                    <NuxtLink
                        to="/dashboard"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <House :size="19" />
                        <span>Home</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/tree"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Network :size="19" />
                        <span>My Tree</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/people"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Users2 :size="19" />
                        <span>People</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/clan"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Shield :size="19" />
                        <span>Clan</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/memories"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Image :size="19" />
                        <span>Memories</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/activity"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <ChartNoAxesColumn :size="19" />
                        <span>Activity</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/invites"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Mail :size="19" />
                        <span>Invites</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/change-requests"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Sheet :size="19" />
                        <span>Change Requests</span>
                    </NuxtLink>

                </nav>
            </div>

            <!-- Bottom navigation and profile -->
            <div class="shrink-0 space-y-4 p-5 text-[15px] font-bold">

                <div class="space-y-1 text-[#1F1A14]">

                    <NuxtLink
                        to="/support"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Volleyball :size="19" />
                        <span>Support</span>
                    </NuxtLink>

                    <NuxtLink
                        to="/settings"
                        :active-class="activeClass"
                        class="flex w-full items-center gap-3 rounded-md p-3 hover:bg-[#EAE0C6]"
                        @click="closeMobileMenu"
                    >
                        <Settings :size="19" />
                        <span>Settings</span>
                    </NuxtLink>

                </div>

                <!-- User profile -->
                <div class="flex min-w-0 items-center gap-2 rounded-lg border border-[#E2D7BD] bg-[#FBF6EE] px-2 py-3">

                    <UAvatar
                        src="https://github.com/benjamincanac.png"
                        class="shrink-0"
                    />

                    <div class="min-w-0 flex-1">
                        <p class="truncate text-sm font-semibold text-[#1F1A14]">
                            {{ summary?.user?.firstName }}
                        </p>
                        <p class="truncate text-xs font-normal text-[#6B5D43]">
                            {{ summary?.user?.email }}
                        </p>
                    </div>

                    <UButton
                        icon="i-lucide-log-out"
                        size="xs"
                        color="neutral"
                        variant="ghost"
                        title="Log out"
                        aria-label="Log out"
                        :loading="isLoggingOut"
                        @click="logout"
                    />
                </div>

            </div>
        </aside>
    </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import {
    House,
    Network,
    Image,
    ChartNoAxesColumn,
    Mail,
    Users2,
    Settings,
    Volleyball,
    Shield,
    Sheet,
    Menu,
    X
} from 'lucide-vue-next'

import { useToast, navigateTo, useTreeSearch, useRoute } from '#imports'
import { authApiFactory } from '~/features/auth/api'
import { treeApiFactory } from '~/features/dashboard/tree/api'

const activeClass = 'bg-[#E7DCBC] text-[#1F1A14]'

const toast = useToast()
const route = useRoute()

const isMobileMenuOpen = ref(false)

const { data: me } = authApiFactory.queries.useMe()

const {
    mutateAsync: signOut,
    isPending: isLoggingOut
} = authApiFactory.mutations.useLogout()

const { searchQuery } = useTreeSearch()

const { data: summary } =
    treeApiFactory.queries.useDashboardSummary()

function closeMobileMenu(): void {
    isMobileMenuOpen.value = false
}

// Close the mobile menu after navigation
watch(
    () => route.fullPath,
    () => closeMobileMenu()
)

async function logout(): Promise<void> {
    try {
        await signOut()
    } catch (err: any) {
        if (err?.status !== 401) {
            toast.add({
                title: "Couldn't log out",
                description: 'Please try again.',
                color: 'error'
            })
            return
        }
    }

    closeMobileMenu()
    await navigateTo('/auth/login')
}
</script>
