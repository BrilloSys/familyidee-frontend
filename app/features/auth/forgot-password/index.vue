<template>
    <div class="public-page-enter w-full p-5">
        <div class="flex justify-center"><AppLogo /></div>
        <div v-if="setNewPassword" class="w-full md:w-1/3 mt-10 mx-auto relative">
            <div v-if="isPasswordReset" class="px-5 md:px-10 2xl:px-28 z-50 relative">
                <div class="w-10 mb-10 h-10 flex justify-center items-center bg-white rounded-md border border-[#D5D7DA] mx-auto">
                    <CircleCheck color="#414651"/>
                </div>

                <h1 class="text-3xl text-center text-[#181D27] font-semibold mb-2.5">Password reset</h1>
                <p class="text-[#535862] mb-10 text-center">Your password has been successfully reset. Click below to log in.</p>

                <NuxtLink to="/auth/login">
                    <UButton class="bg-[#E74B0C] rounded-md hover:bg-[#cf4209] text-white p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center cursor-pointer">
                        Continue
                    </UButton>
                </NuxtLink>

                <NuxtLink to="/auth/login" class="mt-5 text-[#535862] text-sm items-center flex justify-center gap-x-2">
                    <ArrowLeft class="opacity-70"/> <span>Back to log in</span>
                </NuxtLink>

                <div class="z-0 pointer-events-none absolute opacity-80 -top-24 bg-[url(/images/bg-forgot-pattern.png)] bg-center bg-no-repeat bg-cover w-full h-72"></div>
            </div>

            <form v-else class="px-5 md:px-10 2xl:px-28 z-50 relative" @submit.prevent="submitNewPassword">
                <div class="w-10 mb-10 h-10 flex justify-center items-center bg-white rounded-md border border-[#D5D7DA] mx-auto">
                    <KeyRound color="#414651"/>
                </div>

                <h1 class="text-3xl text-center text-[#181D27] font-semibold mb-2.5">Set new password</h1>
                <p class="text-[#535862] mb-10 text-center">Your new password must be different to previously used passwords.</p>

                <div class="space-y-5">
                    <div>
                        <p class="text-sm 2xl:text-base">Password <span class="text-red-400">*</span></p>
                        <UInput
                            v-model="newPassword"
                            type="password"
                            placeholder="Enter your password"
                            size="xl"
                            class="w-full mt-1.5"
                            required
                        />
                    </div>

                    <div>
                        <p class="text-sm 2xl:text-base">Confirm Password <span class="text-red-400">*</span></p>
                        <UInput
                            v-model="confirmPassword"
                            type="password"
                            placeholder="Confirm your password"
                            size="xl"
                            class="w-full mt-1.5"
                            required
                        />
                    </div>
                </div>

                <div class="opacity-90 space-y-1 my-5 text-sm">
                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasMinLength ? 'text-success' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must be at least 8 characters</span>
                    </div>
                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasSpecialChar ? 'text-success' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must contain one special character</span>
                    </div>
                    <div
                        v-if="confirmPassword.length > 0"
                        class="flex justify-start items-center gap-x-2"
                        :class="passwordsMatch ? 'text-success' : 'text-red-500'"
                    >
                        <CircleCheck :size="18" /> <span>Passwords must match</span>
                    </div>
                </div>

                <label v-if="policy" class="mb-4 flex items-start gap-2 text-sm text-[var(--portal-muted)]">
                    <input v-model="acceptedTerms" type="checkbox" required class="mt-1" />
                    <span>I have read and agree to the
                        <a :href="policy.privacyUrl" target="_blank" rel="noopener noreferrer" class="underline">POPIA Notice</a>,
                        <a :href="policy.termsUrl" target="_blank" rel="noopener noreferrer" class="underline">Terms of Service</a> and
                        <a :href="policy.usageUrl" target="_blank" rel="noopener noreferrer" class="underline">Usage Policy</a>.
                    </span>
                </label>
                <p v-if="errorMessage" class="text-sm text-red-600 mb-3">{{ errorMessage }}</p>

                <UButton
                    type="submit"
                    :loading="isLoading"
                    :disabled="!canSubmitNewPassword"
                    class="bg-[#E74B0C] rounded-md hover:bg-[#cf4209] text-white p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center cursor-pointer"
                >
                    Set new password
                </UButton>

                <NuxtLink to="/auth/login" class="mt-5 text-[#535862] text-sm items-center flex justify-center gap-x-2">
                    <ArrowLeft class="opacity-70"/> <span>Back to log in</span>
                </NuxtLink>

                <div class="z-0 pointer-events-none absolute opacity-80 -top-24 bg-[url(/images/bg-forgot-pattern.png)] bg-center bg-no-repeat bg-cover w-full h-72"></div>
            </form>
        </div>

        <div v-else>
            <div v-if="forgotPasswordSuccess" class="w-full md:w-1/3 mt-10 mx-auto relative">
                <div class="text-center px-2.5 md:px-16 2xl:px-28 z-50 relative">
                    <div class="w-10 mb-10 h-10 flex justify-center items-center bg-white rounded-md border border-[#D5D7DA] mx-auto">
                        <Mail color="#414651"/>
                    </div>

                    <h1 class="text-3xl text-[#181D27] font-semibold mb-3">Check your email</h1>
                    <p class="text-[#475467] text-sm">
                        A one-time password (OTP) has been sent to <span class="font-medium text-[#181D27]">{{ email }}</span>. Please enter it below to continue resetting your password.
                    </p>

                    <p
                        v-if="devOtpHint"
                        class="mt-3 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-md px-3 py-2"
                    >
                        Demo mode (SMTP off) — your code is: <strong class="tracking-widest">{{ devOtpHint }}</strong>
                    </p>

                    <form class="w-fit mx-auto" @submit.prevent="submitOtp">
                        <UPinInput
                            v-model="otpValue"
                            type="number"
                            :length="6"
                            otp
                            :ui="{
                                base: 'w-[64px] h-[64px] sm:w-[76px] sm:h-[76px] text-xl text-center',
                            }"
                            class="my-8 justify-center"
                        />
                        <p class="text-xs text-gray-500">
    OTP: {{ otpCode }} | Length: {{ otpCode.length }}
</p>

                        <p v-if="errorMessage" class="text-sm text-red-600 mb-3">{{ errorMessage }}</p>

                        <UButton
                            type="submit"
                            :loading="isLoading"
                            :disabled="otpCode.length !== 6"
                            class="bg-[#E74B0C] rounded-md hover:bg-[#cf4209] text-white p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center cursor-pointer"
                        >
                            Verify email
                        </UButton>
                    </form>

                    <p class="my-7.5 text-sm text-[#535862]">
                        Didn't receive the email?
                        <button
                            type="button"
                            :disabled="isLoading"
                            class="text-[#E74B0C] hover:underline font-medium cursor-pointer"
                            @click="requestResetCode(true)"
                        >
                            Click to resend
                        </button>
                    </p>

                    <NuxtLink to="/auth/login" class="text-[#535862] text-sm items-center flex justify-center gap-x-2">
                        <ArrowLeft class="opacity-70"/> <span>Back to log in</span>
                    </NuxtLink>
                </div>

                <div class="z-0 pointer-events-none absolute opacity-80 -top-24 bg-[url(/images/bg-forgot-pattern.png)] bg-center bg-no-repeat bg-cover w-full h-72"></div>
            </div>

            <div v-else class="w-full md:w-1/3 mt-10 mx-auto relative">
                <form class="px-2.5 md:px-10 2xl:px-28 z-50 relative" @submit.prevent="requestResetCode(false)">
                    <div class="w-10 mb-10 h-10 flex justify-center items-center bg-white rounded-md border border-[#D5D7DA] mx-auto">
                        <KeyRound color="#414651"/>
                    </div>

                    <h1 class="text-3xl text-center text-[#181D27] font-semibold mb-2.5">{{ settingUp ? 'Set up your account' : 'Forgot password?' }}</h1>
                    <p class="text-[#535862] mb-10 text-center">{{ settingUp ? 'Verify your email address and choose a password.' : 'We’ll send you a password reset code.' }}</p>

                    <div class="mb-4">
                        <p class="text-sm 2xl:text-base">Email <span class="text-red-400">*</span></p>
                        <UInput
                            v-model="email"
                            type="email"
                            placeholder="Enter your email"
                            size="xl"
                            class="w-full mt-1.5"
                            required
                        />
                    </div>

                    <p v-if="errorMessage" class="text-sm text-red-600 mb-3">{{ errorMessage }}</p>

                    <UButton
                        type="submit"
                        :loading="isLoading"
                        class="bg-[#E74B0C] rounded-md hover:bg-[#cf4209] text-white p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center cursor-pointer"
                    >
                        Reset password
                    </UButton>

                    <NuxtLink to="/auth/login" class="mt-5 text-[#535862] text-sm items-center flex justify-center gap-x-2">
                        <ArrowLeft class="opacity-70"/> <span>Back to log in</span>
                    </NuxtLink>
                </form>

                <div class="z-0 pointer-events-none absolute opacity-80 -top-24 bg-[url(/images/bg-forgot-pattern.png)] bg-center bg-no-repeat bg-cover w-full h-72"></div>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue'
import { ArrowLeft, KeyRound, Mail, CircleCheck } from 'lucide-vue-next'
import { useToast } from '#imports'

const toast = useToast()

const route = useRoute()
const settingUp = computed(() => route.query.setup === '1')
const email = ref(typeof route.query.email === 'string' ? route.query.email : '')
interface SetupPolicy { version: string; privacyUrl: string; termsUrl: string; usageUrl: string }
const policy = ref<SetupPolicy | null>(null)
const acceptedTerms = ref(false)
const otpValue = ref<(number | undefined)[]>([])
const newPassword = ref('')
const confirmPassword = ref('')

const setNewPassword = ref(false)
const forgotPasswordSuccess = ref(false)
const isPasswordReset = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const devOtpHint = ref<string | null>(null)

const otpCode = computed(() => otpValue.value.map((d) => String(d ?? '')).join(''))
const hasMinLength = computed(() => newPassword.value.length >= 8)
const hasSpecialChar = computed(() => /[^A-Za-z0-9]/.test(newPassword.value))
const passwordsMatch = computed(
    () => newPassword.value.length > 0 && newPassword.value === confirmPassword.value
)
const canSubmitNewPassword = computed(
    () => hasMinLength.value && hasSpecialChar.value && passwordsMatch.value && (!policy.value || acceptedTerms.value)
)

async function requestResetCode(isResend = false): Promise<void> {
    if (!email.value.trim()) return
    isLoading.value = true
    errorMessage.value = ''

    try {
        const res = await $fetch<{ message: string; devOtp?: string | null }>(
            '/api/auth/forgot-password',
            {
                method: 'POST',
                body: { email: email.value.trim() },
            }
        )

        devOtpHint.value = res.devOtp ?? null
        forgotPasswordSuccess.value = true

        if (isResend) {
            otpValue.value = []
            toast.add({ title: 'Reset code resent', color: 'success' })
        }
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Could not send reset instructions.'
    } finally {
        isLoading.value = false
    }
}


async function submitOtp(): Promise<void> {
    if (otpCode.value.length !== 6 || isLoading.value) return

    isLoading.value = true
    errorMessage.value = ''

    try {
        const response = await $fetch<{ valid: boolean; message: string; policy?: SetupPolicy | null }>(
            '/api/auth/verify-reset-otp',
            {
                method: 'POST',
                body: {
                    email: email.value.trim(),
                    code: otpCode.value,
                },
            }
        )

        if (response.valid) {
            policy.value = response.policy ?? null
            acceptedTerms.value = false
            setNewPassword.value = true
            errorMessage.value = ''
            newPassword.value = ''
            confirmPassword.value = ''
        } else {
            errorMessage.value = response.message || 'Invalid or expired code.'
        }
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Invalid or expired code.'
    } finally {
        isLoading.value = false
    }
}


async function submitNewPassword(): Promise<void> {
    if (!canSubmitNewPassword.value) return
    isLoading.value = true
    errorMessage.value = ''

    try {
        await $fetch('/api/auth/reset-password', {
            method: 'POST',
            body: {
                email: email.value.trim(),
                code: otpCode.value,
                newPassword: newPassword.value,
                acceptedTerms: acceptedTerms.value,
                acceptedPolicyVersion: policy.value?.version,
            },
        })
        isPasswordReset.value = true
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Could not reset password.'
    } finally {
        isLoading.value = false
    }
}
</script>
