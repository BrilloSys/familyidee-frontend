<template>
    <div class="portal-menu" :data-collapsed="collapsed" @keydown.esc="closeMobileMenu(true)">
        <header class="mobile-menu-header">
            <button ref="mobileToggle" type="button" class="menu-icon-button"
                :aria-label="mobileOpen ? 'Close portal menu' : 'Open portal menu'"
                :aria-expanded="mobileOpen" aria-controls="portal-menu-panel"
                @click="toggleMobileMenu">
                <X v-if="mobileOpen" :size="21" aria-hidden="true" />
                <Menu v-else :size="21" aria-hidden="true" />
            </button>
            <NuxtLink :to="brandLink" :aria-label="brandLabel" @click="closeMobileMenu()">
                <AppLogo decorative class="mobile-wordmark" />
            </NuxtLink>
        </header>

        <aside id="portal-menu-panel" class="menu-panel" :data-mobile-open="mobileOpen">
            <header class="desktop-menu-header">
                <NuxtLink :to="brandLink" :aria-label="brandLabel" class="desktop-brand">
                    <AppLogo decorative class="menu-wordmark" />
                    <AppLogo decorative variant="badge" class="menu-badge" />
                </NuxtLink>
                <button type="button" class="menu-icon-button collapse-toggle"
                    :aria-label="collapsed ? 'Expand portal menu' : 'Collapse portal menu'"
                    :title="collapsed ? 'Expand portal menu' : 'Collapse portal menu'"
                    :aria-expanded="!collapsed" aria-controls="portal-menu-panel"
                    @click="collapsed = !collapsed">
                    <PanelLeftOpen v-if="collapsed" :size="19" aria-hidden="true" />
                    <PanelLeftClose v-else :size="19" aria-hidden="true" />
                </button>
            </header>

            <div class="menu-scroll thin-scroll">
                <div v-if="!officeMode && !officePending" ref="searchField" class="menu-search">
                    <UInput
                        v-model="searchQuery"
                        icon="i-lucide-search"
                        aria-label="Search family"
                        size="md"
                        placeholder="Search family…"
                        class="w-full"
                        :ui="{ base: 'bg-[var(--portal-page)] text-[var(--portal-ink)] ring-[var(--portal-border)]' }"
                    />
                </div>
                <button v-if="!officeMode && !officePending" type="button" class="menu-link collapsed-search" title="Search family"
                    aria-label="Search family" @click="expandSearch">
                    <Search :size="19" aria-hidden="true" />
                </button>

                <nav v-if="officeMode && officeSections.length" aria-label="Office sections" class="menu-links">
                    <ULink v-for="item in officeSections" :key="item.id"
                        :to="{ path: '/office-admin', query: { section: item.id } }" raw
                        :active="isOfficeWorkspace && activeSection === item.id"
                        :aria-current="isOfficeWorkspace && activeSection === item.id ? 'page' : undefined"
                        active-class="menu-link-active" class="menu-link" :title="item.label" :aria-label="item.label"
                        @click="closeMobileMenu()">
                        <component :is="item.icon" :size="19" aria-hidden="true" />
                        <span class="menu-link-label">{{ item.label }}</span>
                    </ULink>
                </nav>
                <nav v-else-if="!officeMode && !officePending" aria-label="Portal navigation" class="menu-links">
                    <NuxtLink v-for="item in familyLinks" :key="item.to" :to="item.to" exact-active-class="menu-link-active"
                        class="menu-link" :title="item.label" :aria-label="item.label" @click="closeMobileMenu()">
                        <component :is="item.icon" :size="19" aria-hidden="true" />
                        <span class="menu-link-label">{{ item.label }}</span>
                    </NuxtLink>
                </nav>
            </div>

            <div class="menu-profile">
                <UAvatar v-if="fullName" :alt="fullName" size="sm" class="shrink-0" />
                <div v-if="fullName" class="profile-text">
                    <p class="truncate text-sm font-semibold">{{ fullName }}</p>
                    <p class="profile-email truncate text-xs">{{ officeAccess?.user.email }}</p>
                </div>
                <UButton
                    icon="i-lucide-log-out"
                    size="sm"
                    color="neutral"
                    variant="ghost"
                    title="Log out"
                    aria-label="Log out"
                    :loading="isLoggingOut"
                    @click="logout"
                />
            </div>
        </aside>
    </div>
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
    ChartNoAxesColumn, House, Image, Mail, Menu, Network, PanelLeftClose,
    PanelLeftOpen, Search, Settings, Sheet, Shield, Users2, Volleyball, X,
} from 'lucide-vue-next'
import { navigateTo, useCookie, useRoute, useToast } from '#imports'
import { useTreeSearch } from '~/composables/useTreeSearch'
import { authApiFactory } from '~/features/auth/api'
import { reloadPortalSession } from '~/features/auth/office-admin/impersonation'
import { useOfficeNavigation } from '~/features/auth/office-admin/navigation'

const familyLinks = [
    { to: '/dashboard', label: 'Home', icon: House },
    { to: '/tree', label: 'My Tree', icon: Network },
    { to: '/people', label: 'People', icon: Users2 },
    { to: '/clan', label: 'Clan', icon: Shield },
    { to: '/memories', label: 'Memories', icon: Image },
    { to: '/activity', label: 'Activity', icon: ChartNoAxesColumn },
    { to: '/invites', label: 'Invites', icon: Mail },
    { to: '/change-requests', label: 'Change Requests', icon: Sheet },
    { to: '/support', label: 'Support', icon: Volleyball },
    { to: '/settings', label: 'Settings', icon: Settings },
]

const route = useRoute()
const {
    access: { data: officeAccess, isPending: officePending }, navigation: officeSections, activeSection,
} = useOfficeNavigation()
const isOfficeWorkspace = computed(() => route.meta.officeWorkspace === true)
const officeMode = computed(() => isOfficeWorkspace.value || officeSections.value.length > 0)
const brandLink = computed(() => officeMode.value ? '/office-admin' : '/dashboard')
const brandLabel = computed(() => officeMode.value ? 'Office Admin' : 'Family iDee dashboard')
const toast = useToast()
const collapsed = useCookie<boolean>('familyidee-menu-collapsed', {
    default: () => false,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
})
const mobileOpen = ref(false)
const mobileToggle = ref<HTMLButtonElement | null>(null)
const searchField = ref<HTMLElement | null>(null)
const { searchQuery } = useTreeSearch()
const { mutateAsync: signOut, isPending: isLoggingOut } = authApiFactory.mutations.useLogout()
const profile = computed(() => officeAccess.value?.user)
const fullName = computed(() => [profile.value?.firstName, profile.value?.lastName].filter(Boolean).join(' '))

function toggleMobileMenu() {
    mobileOpen.value = !mobileOpen.value
}

function closeMobileMenu(restoreFocus = false) {
    if (!mobileOpen.value) return
    mobileOpen.value = false
    if (restoreFocus) mobileToggle.value?.focus({ preventScroll: true })
}

async function expandSearch() {
    collapsed.value = false
    await nextTick()
    searchField.value?.querySelector('input')?.focus()
}

watch(() => route.fullPath, () => closeMobileMenu())

async function logout() {
    const impersonating = !!officeAccess.value?.impersonation
    try {
        await signOut()
    } catch (error) {
        if ((error as { status?: number })?.status !== 401) {
            toast.add({ title: "Couldn't log out", description: 'Please try again.', color: 'error' })
            return
        }
    }
    closeMobileMenu()
    if (impersonating) return reloadPortalSession('/auth/login')
    await navigateTo('/auth/login')
}
</script>

<style scoped>
.portal-menu {
    position: sticky;
    top: var(--impersonation-banner-height, 0px);
    z-index: 40;
    align-self: flex-start;
    color: var(--portal-ink);
}

.mobile-menu-header,
.desktop-menu-header {
    display: flex;
    align-items: center;
    gap: .75rem;
    padding: .5rem 1rem;
    background: var(--portal-sidebar);
}

.mobile-menu-header {
    min-height: 3.75rem;
    border-bottom: 1px solid var(--portal-border);
}

.mobile-wordmark { --logo-width: 7.5rem; }

.desktop-menu-header,
.menu-badge,
.collapsed-search {
    display: none;
}

.menu-panel {
    display: none;
    position: absolute;
    inset: 100% 0 auto;
    max-height: calc(100dvh - 3.75rem - var(--impersonation-banner-height, 0px));
    flex-direction: column;
    background: var(--portal-sidebar);
    border-bottom: 1px solid var(--portal-border);
    box-shadow: 0 10px 20px rgb(31 26 20 / .12);
}

.menu-panel[data-mobile-open='true'] { display: flex; }

.menu-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: .75rem;
}

.menu-search { margin-bottom: .75rem; }

.menu-links {
    display: grid;
    gap: .2rem;
}

.menu-link,
.menu-icon-button {
    display: flex;
    align-items: center;
    gap: .7rem;
    min-height: 2.65rem;
    padding-inline: .7rem;
    border-radius: .55rem;
    color: var(--portal-ink);
    font-size: .875rem;
    font-weight: 650;
    text-decoration: none;
}

.menu-icon-button {
    width: 2.65rem;
    flex: none;
    justify-content: center;
    padding: 0;
    border: 1px solid var(--portal-border);
}

.menu-link svg { flex-shrink: 0; }
.menu-link:hover, .menu-icon-button:hover { background: var(--portal-hover); }
.menu-link-active, .menu-link-active:hover { background: var(--portal-active); color: var(--portal-accent); }

.menu-link:focus-visible,
.menu-icon-button:focus-visible,
.desktop-brand:focus-visible {
    outline: 2px solid var(--portal-accent);
    outline-offset: -2px;
}

.menu-profile {
    display: flex;
    align-items: center;
    gap: .5rem;
    min-width: 0;
    padding: .75rem;
    border-top: 1px solid var(--portal-border);
}

.profile-text { flex: 1; min-width: 0; }
.profile-email { color: var(--portal-muted); }

@media (min-width: 64rem) {
    .portal-menu { width: 16rem; flex: none; z-index: 10; }
    .portal-menu[data-collapsed='true'] { width: 4.5rem; }
    .mobile-menu-header { display: none; }

    .menu-panel {
        position: static;
        display: flex;
        height: calc(100dvh - var(--impersonation-banner-height, 0px));
        max-height: none;
        border: 0;
        border-right: 1px solid var(--portal-border);
        box-shadow: none;
    }

    .desktop-menu-header {
        display: flex;
        justify-content: space-between;
        min-height: 4.4rem;
        border-bottom: 1px solid var(--portal-border);
    }

    .desktop-brand { display: flex; align-items: center; justify-content: center; border-radius: .35rem; }
    .menu-wordmark { --logo-width: 8.25rem; }
    .collapse-toggle { width: 2.25rem; min-height: 2.25rem; }

    .portal-menu[data-collapsed='true'] .desktop-menu-header {
        flex-direction: column;
        gap: .45rem;
        padding: .65rem .4rem;
    }

    .portal-menu[data-collapsed='true'] :is(.menu-wordmark, .menu-search, .menu-link-label, .profile-text) {
        display: none;
    }

    .portal-menu[data-collapsed='true'] .menu-badge { display: inline-block; }
    .portal-menu[data-collapsed='true'] .menu-scroll { padding: .45rem; }
    .portal-menu[data-collapsed='true'] .menu-link { justify-content: center; padding-inline: 0; }
    .portal-menu[data-collapsed='true'] .collapsed-search { display: flex; width: 100%; margin-bottom: .2rem; }
    .portal-menu[data-collapsed='true'] .menu-profile { flex-direction: column; gap: .25rem; padding: .5rem .25rem; }
}
</style>
