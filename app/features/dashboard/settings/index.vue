<template>
    <div class="h-full w-full">
        <div class="flex justify-between items-start">
            <div class="w-2/3">
                <h1 class="font-semibold text-[#181D27] text-2xl">Account Settings</h1>
                <p class="text-[#535862] mt-1">
                    Manage your account details, privacy, and preferences.
                </p>
            </div>

            <div class="w-1/3">
                <UInput icon="i-lucide-search" size="md" variant="outline" placeholder="Search..." class="w-full"/>
            </div>
        </div>

        <USeparator class="mt-5 mb-3"/>

        <!-- tabs -->
        <UTabs 
            :items="items" 
            variant="link" 
            :ui="{ 
                trigger: 'px-5 text-sm font-semibold text-[#667085] cursor-pointer data-[state=active]:text-primary',
                indicator: 'bg-[#D92D20]'
            }" 
            class="gap-7 text-xs font-semibold"
        >
            <template #account="{ item }">
                <h1 class="font-semibold text-[#181D27] text-xl">Profile Information</h1>

                <UForm :state="state" class="flex justify-start gap-4 mt-5">
                    <UFormField label="Email" name="email" class="w-1/3">
                        <UInput icon="i-lucide-mail" size="md" variant="outline" placeholder="Search..." class="w-full"/>
                    </UFormField>
                    <UFormField label="Phone Number" name="username" class="w-1/3">
                        <UInput icon="i-lucide-mail" size="md" variant="outline" placeholder="Search..." class="w-full"/>
                    </UFormField>
                </UForm>

                <KinshipLanguageSelect show-description class="mt-6 max-w-sm" />

                <USeparator class="my-10"/>

                <div class="bg-[#FEE4E2] rounded-md p-5">
                    <h1 class="font-semibold text-[#D92D20] text-xl">Danger Zone</h1>
                    <AppDialog v-model:open="open" size="small" title="Delete account">
                        <UButton label="Delete account" color="error" class="mt-5 rounded-full" />
                        <template #body>
                            <p class="text-sm text-[var(--portal-muted)]">Account deletion is currently unavailable.</p>
                        </template>
                        <template #footer>
                            <UButton type="button" variant="ghost" color="neutral" @click="open = false">Close</UButton>
                        </template>
                    </AppDialog>
                </div>
            </template>
                      <template #password="{ item }">
    <div class="max-w-xl">
        <h1 class="font-semibold text-[#181D27] text-xl">Password</h1>
        <p class="text-[#535862] mt-1">
            Update your password to keep your account secure.
        </p>

        <UForm
            :state="passwordForm"
            class="space-y-5 mt-6"
            @submit="changePassword"
        >
            <UFormField label="Current Password" name="currentPassword">
                <UInput
                    v-model="passwordForm.currentPassword"
                    type="password"
                    placeholder="Enter current password"
                    class="w-full"
                />
            </UFormField>

            <UFormField label="New Password" name="newPassword">
                <UInput
                    v-model="passwordForm.newPassword"
                    type="password"
                    placeholder="Enter new password"
                    class="w-full"
                />
            </UFormField>

            <UFormField label="Confirm New Password" name="confirmPassword">
                <UInput
                    v-model="passwordForm.confirmPassword"
                    type="password"
                    placeholder="Confirm new password"
                    class="w-full"
                />
            </UFormField>

            <p v-if="passwordError" class="text-sm text-red-600">
                {{ passwordError }}
            </p>

            <p v-if="passwordSuccess" class="text-sm text-success">
                {{ passwordSuccess }}
            </p>

            <UButton
                type="submit"
                :loading="changingPassword"
                :disabled="changingPassword"
            >
                Update Password
            </UButton>
        </UForm>
    </div>
</template>
        </UTabs>
    </div>
</template>


<script setup lang="ts">
import { useRuntimeConfig } from '#app'
import type { TabsItem } from '@nuxt/ui'
import { ref, reactive } from 'vue'


// ---------------------------------------------------------
// ACCOUNT SETTINGS
// ---------------------------------------------------------

const open = ref(false)

const state = reactive({
    email: '',
    phoneNumber: ''
})
// ---------------------------------------------------------
// TABS
// ---------------------------------------------------------

const items = [
    {
        label: 'Account',
        slot: 'account'
    },
    {
        label: 'Notifications',
        slot: 'notifications'
    },
    {
        label: 'Password',
        slot: 'password'
    },
    {
        label: 'Team',
        slot: 'team'
    },
    {
        label: 'Plan',
        slot: 'plan'
    },
    {
        label: 'Billing',
        slot: 'billing'
    },
    {
        label: 'Email',
        slot: 'email'
    }
] satisfies TabsItem[]

// ---------------------------------------------------------
// API CONFIGURATION
// ---------------------------------------------------------

const config = useRuntimeConfig()

// ---------------------------------------------------------
// PASSWORD FORM
// ---------------------------------------------------------

const passwordForm = reactive({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
})

const changingPassword = ref(false)
const passwordSuccess = ref('')
const passwordError = ref('')

const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// ---------------------------------------------------------
// CHANGE PASSWORD
// ---------------------------------------------------------

async function changePassword(): Promise<void> {
    passwordSuccess.value = ''
    passwordError.value = ''

    if (
        !passwordForm.currentPassword ||
        !passwordForm.newPassword ||
        !passwordForm.confirmPassword
    ) {
        passwordError.value = 'Please complete all password fields.'
        return
    }

    if (passwordForm.newPassword.length < 8) {
        passwordError.value =
            'Your new password must contain at least 8 characters.'
        return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        passwordError.value = 'Your new passwords do not match.'
        return
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
        passwordError.value =
            'Your new password must be different from your current password.'
        return
    }

    changingPassword.value = true

    try {
        const response = await $fetch<{ message: string }>(
            `${config.public.apiBase}/api/auth/change-password`,
            {
                method: 'POST',
                credentials: 'include',
                body: {
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword
                }
            }
        )

        passwordSuccess.value =
            response.message || 'Your password has been changed successfully.'

        passwordForm.currentPassword = ''
        passwordForm.newPassword = ''
        passwordForm.confirmPassword = ''

        showCurrentPassword.value = false
        showNewPassword.value = false
        showConfirmPassword.value = false

    } catch (error: unknown) {
        const apiError = error as {
            data?: {
                message?: string
                errors?: string[]
            }
        }

        passwordError.value =
            apiError.data?.errors?.join(' ') ||
            apiError.data?.message ||
            'Unable to change your password. Please try again.'

    } finally {
        changingPassword.value = false
    }
}
</script>
