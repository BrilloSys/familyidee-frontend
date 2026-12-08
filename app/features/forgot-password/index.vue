
<template>
    <div class="w-full p-5">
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
                <p class="text-[#535862] mb-10 text-center">Choose a strong password that you haven't used before.</p>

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
                        :class="hasMinLength ? 'text-emerald-600' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must be at least 8 characters</span>
                    </div>

                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasSpecialChar ? 'text-emerald-600' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must contain one special character</span>
                    </div>

                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasUppercase ? 'text-emerald-600' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must contain an uppercase letter</span>
                    </div>

                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasLowercase ? 'text-emerald-600' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must contain a lowercase letter</span>
                    </div>

                    <div
                        class="flex justify-start items-center gap-x-2"
                        :class="hasDigit ? 'text-emerald-600' : 'text-[#535862]'"
                    >
                        <CircleCheck :size="18" /> <span>Must contain a number</span>
                    </div>

                    <div
                        v-if="confirmPassword.length > 0"
                        class="flex justify-start items-center gap-x-2"
                        :class="passwordsMatch ? 'text-emerald-600' : 'text-red-500'"
                    >
                        <CircleCheck :size="18" /> <span>Passwords must match</span>
                    </div>
                </div>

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
                        If an account exists for
                        <span class="font-medium text-[#181D27]">{{ email }}</span>,
                        a reset code will be sent to that address. Enter it below to continue.
                    </p>

                    <p
                        v-if="devOtpHint"
                        class="mt-3 text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-md px-3 py-2"
                    >
                        Development mode — your code is:
                        <strong class="tracking-widest">{{ devOtpHint }}</strong>
                    </p>

                    <form class="w-fit mx-auto" @submit.prevent="submitOtp">
                        <UPinInput
                            v-model="otpValue"
                            type="number"
                            :length="6"
                            otp
                            :ui="{
                                base: 'w-[44px] h-[52px] sm:w-[54px] sm:h-[60px] text-xl text-center',
                            }"
                            class="my-8 justify-center"
                        />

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
                            :disabled="isLoading || resendCountdown > 0"
                            class="text-[#E74B0C] hover:underline font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            @click="requestResetCode(true)"
                        >
                            {{ resendCountdown > 0 ? `Resend in ${resendCountdown}s` : 'Click to resend' }}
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

                    <h1 class="text-3xl text-center text-[#181D27] font-semibold mb-2.5">Forgot password?</h1>
                    <p class="text-[#535862] mb-10 text-center">No worries, we'll send you reset instructions.</p>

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
import { computed, onBeforeUnmount, ref } from 'vue'
import { ArrowLeft, KeyRound, Mail, CircleCheck } from 'lucide-vue-next'
import { useToast } from '#imports'

const toast = useToast()

const email = ref('')
const otpValue = ref<(string | number)[]>([])
const newPassword = ref('')
const confirmPassword = ref('')

const setNewPassword = ref(false)
const forgotPasswordSuccess = ref(false)
const isPasswordReset = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')
const devOtpHint = ref<string | null>(null)
const resendCountdown = ref(0)

let resendTimer: ReturnType<typeof setInterval> | null = null

const otpCode = computed(() =>
    otpValue.value.map((d) => String(d ?? '')).join('')
)

const hasMinLength = computed(() => newPassword.value.length >= 8)
const hasSpecialChar = computed(() => /[^A-Za-z0-9]/.test(newPassword.value))
const hasUppercase = computed(() => /[A-Z]/.test(newPassword.value))
const hasLowercase = computed(() => /[a-z]/.test(newPassword.value))
const hasDigit = computed(() => /[0-9]/.test(newPassword.value))

const passwordsMatch = computed(
    () => newPassword.value.length > 0 &&
        newPassword.value === confirmPassword.value
)

const canSubmitNewPassword = computed(
    () =>
        hasMinLength.value &&
        hasSpecialChar.value &&
        hasUppercase.value &&
        hasLowercase.value &&
        hasDigit.value &&
        passwordsMatch.value
)

function startResendCountdown(): void {
    if (resendTimer) clearInterval(resendTimer)

    resendCountdown.value = 60

    resendTimer = setInterval(() => {
        if (resendCountdown.value > 0) {
            resendCountdown.value--
        }

        if (resendCountdown.value <= 0 && resendTimer) {
            clearInterval(resendTimer)
            resendTimer = null
        }
    }, 1000)
}

async function requestResetCode(isResend = false): Promise<void> {
    if (!email.value.trim() || isLoading.value) return

    if (isResend && resendCountdown.value > 0) return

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
        otpValue.value = []

        startResendCountdown()

        if (isResend) {
            toast.add({
                title: 'Reset code requested',
                description: res.message,
                color: 'success',
            })
        }
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Could not send reset instructions.'

        // The server may enforce the cooldown even if the request was rejected.
        if (isResend && err?.statusCode === 429) {
            startResendCountdown()
        }
    } finally {
        isLoading.value = false
    }
}

async function submitOtp(): Promise<void> {
    if (otpCode.value.length !== 6 || isLoading.value) return

    isLoading.value = true
    errorMessage.value = ''

    try {
        await $fetch('/api/auth/verify-reset-otp', {
            method: 'POST',
            body: {
                email: email.value.trim(),
                code: otpCode.value,
            },
        })

        setNewPassword.value = true
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Invalid or expired code.'
        otpValue.value = []
    } finally {
        isLoading.value = false
    }
}

async function submitNewPassword(): Promise<void> {
    if (!canSubmitNewPassword.value || isLoading.value) return

    isLoading.value = true
    errorMessage.value = ''

    try {
        await $fetch('/api/auth/reset-password', {
            method: 'POST',
            body: {
                email: email.value.trim(),
                code: otpCode.value,
                newPassword: newPassword.value,
            },
        })

        isPasswordReset.value = true
        devOtpHint.value = null
    } catch (err: any) {
        errorMessage.value =
            err?.data?.message ?? err?.message ?? 'Could not reset password.'
    } finally {
        isLoading.value = false
    }
}

onBeforeUnmount(() => {
    if (resendTimer) {
        clearInterval(resendTimer)
        resendTimer = null
    }
})
</script>
