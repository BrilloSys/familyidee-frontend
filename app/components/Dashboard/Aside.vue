<template>
    <div class="h-full flex flex-col items-between relative bg-[#F4EBD5] border-r border-[#E2D7BD]">
        <div class="thin-scroll flex-1 overflow-y-auto p-5 pb-24">
            
            <NuxtLink to="/" class="flex flex-row justify-start gap-2 w-full h-[8vh] 2xl:h-[7vh]">
                <img src="/images/fam-id-logo.png" class="w-3/4 h-full "/>
            </NuxtLink>

    <UInput
      v-model="searchQuery"
      class="mt-7.5 mb-5"
      icon="i-lucide-search"
      size="md"
      variant="outline"
      placeholder="Search name, surname, totem, or use * and ?..."
      :ui="{
        base: 'bg-[#FBF6EE] text-[#9B8B6A] border-[#E2D7BD] h-10'
      }"
    />
            
            
            <!-- <UInput 
                class="mt-7.5 mb-5 " icon="i-lucide-search" size="md" variant="outline" placeholder="Search..." 
                :ui="{
                    base:'bg-[#FBF6EE] text-[#9B8B6A] border-[#E2D7BD] h-10'
                }"
            /> -->

            <div class="space-y-2 text-[#1F1A14] text-[15px] font-bold">
                <NuxtLink to="/dashboard" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2"  :active-class="activeClass">
                    <House :size="18" class=""/>
                    <p>Home</p>
                </NuxtLink>

                <NuxtLink to="/tree" :active-class="activeClass" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Network :size="18" />
                    <p>My Tree</p>
                </NuxtLink>

                <NuxtLink :active-class="activeClass" to="/people" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Users2 :size="18" />
                    <p>People</p>
                </NuxtLink>

                <!-- <NuxtLink :active-class="activeClass" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Image :size="18" />
                    <p>Memories</p>
                </NuxtLink> -->

                <NuxtLink
                 to="/memories"
                  :active-class="activeClass"
                        class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2"
                      >
                      <Image :size="18" />
                       <p>Memories</p>
                        </NuxtLink>

                <NuxtLink to="/activity" :active-class="activeClass" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <ChartNoAxesColumn :size="18" />
                    <p>Activity</p>
                </NuxtLink>

                <NuxtLink to="/invites" :active-class="activeClass" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Mail :size="18" />
                    <p>Invites</p>
                </NuxtLink>
            </div>
        </div>

        <div class="p-5 flex flex-col text-[15px] font-bold">
            <div class="space-y-0 text-[#1F1A14] mb-5">
                <NuxtLink  :active-class="activeClass" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Volleyball :size="18" />
                    <p>Support</p>
                </NuxtLink>

                <NuxtLink :active-class="activeClass" to="/settings" class="flex p-2 rounded-md hover:bg-[#EAE0C6] cursor-pointer w-full justify-start items-center gap-2">
                    <Settings :size="18" />
                    <p>Settings</p>
                </NuxtLink>
            </div>

            <!-- <div class="flex justify-start px-2 py-1 items-center gap-2.5 border rounded-lg bg-[#FBF6EE] border-[#E2D7BD]">
                <div class="w-8 h-8">
                    <UAvatar src="https://github.com/benjamincanac.png" class="w-full h-full"/>
                </div>

                <div>
                    <p class="text-[#1F1A14] text-sm font-semibold">{{ summary?.user.firstName }}</p>
                    <p class="font-thin text-[#6B5D43] text-xs">{{ summary?.user.email }}</p>
                </div>
            </div> -->

            <div class="flex justify-between items-center px-2 py-1 gap-2.5 border rounded-lg bg-[#FBF6EE] border-[#E2D7BD]">
    <div class="flex items-center gap-2.5 min-w-0">
        <UAvatar
            :alt="displayName"
            class="w-8 h-8"
            :ui="{ root: 'bg-[#F5DCC9]', fallback: 'text-[#8A2E0F] text-xs font-semibold' }"
        />

        <div class="min-w-0">
            <p class="text-[#1F1A14] text-sm font-semibold truncate">{{ displayName }}</p>
            <p class="font-thin text-[#6B5D43] text-xs truncate">{{ me?.email }}</p>
        </div>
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
    </div>
</template>

<!-- <script setup lang="ts">
import { House, Network, Image,ChartNoAxesColumn, Mail, Users2, Settings, Volleyball } from 'lucide-vue-next';
import { treeApiFactory } from '~/features/dashboard/tree/api';
const activeClass =
  "bg-[#E7DCBC] text-[#1F1A14]"
  const { data: summary, isPending, isError, error, fetchStatus } =
  treeApiFactory.queries.useDashboardSummary();
const { mutateAsync: signOut, isPending: isLoggingOut } = authApiFactory.mutations.useLogout()


  async function logout(): Promise<void> {
    try {
        await signOut()
    } catch (err: any) {
        // a 401 just means the session was already gone, so carry on to the login page
        if (err?.status !== 401) {
            toast.add({ title: "Couldn't log out", description: 'Please try again.', color: 'error' })
            return
        }
    }
    await navigateTo('/auth/login')
</script> -->


<script setup lang="ts">
import { computed } from 'vue'
import { House, Network, Image, ChartNoAxesColumn, Mail, Users2, Settings, Volleyball } from 'lucide-vue-next'
import { useToast, navigateTo } from '#imports'
import { authApiFactory } from '~/features/auth/api'
import { treeApiFactory } from '~/features/dashboard/tree/api';
import { filterByWildcard } from '~/utils/wildcardSearch'
import { ref} from 'vue'

const activeClass = "bg-[#E7DCBC] text-[#1F1A14]"
const searchQuery = ref('')
const toast = useToast()
const { data: me } = authApiFactory.queries.useMe()
const { mutateAsync: signOut, isPending: isLoggingOut } = authApiFactory.mutations.useLogout()

const displayName = computed(() =>
    me.value ? `${me.value.firstName} ${me.value.lastName}`.trim() : ''
)
const { data: summary, isPending, isError, error, fetchStatus } =
  treeApiFactory.queries.useDashboardSummary();

async function logout(): Promise<void> {
    try {
        await signOut()
    } catch (err: any) {
        // a 401 just means the session was already gone, so carry on to the login page
        if (err?.status !== 401) {
            toast.add({ title: "Couldn't log out", description: 'Please try again.', color: 'error' })
            return
        }
    }
    await navigateTo('/auth/login')
}
</script>