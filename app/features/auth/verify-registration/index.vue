
<template>
  <div class="min-h-screen flex items-center justify-center bg-[#FFFCF6] p-5">
    <div class="w-full max-w-md flex flex-col items-center">
      <img src="/images/Vector.svg" class="w-10 mb-8" />

      <h1 class="text-3xl font-semibold text-center text-[#181D27] mb-3">
        Verify your email
      </h1>

      <p class="text-[#535862] text-center mb-8">
        We've sent a six-digit verification code to
        <strong>{{ email }}</strong>.
        Enter it below to complete your registration.
      </p>

      <form class="w-full space-y-5" @submit.prevent="verifyCode">
        <div>
          <label for="code" class="text-[#414651] block mb-2">
            Verification code
          </label>

          <UInput
            id="code"
            v-model="code"
            placeholder="Enter 6-digit code"
            size="xl"
            maxlength="6"
            inputmode="numeric"
            autocomplete="one-time-code"
            class="w-full"
          />
        </div>

        <p v-if="errorMessage" class="text-red-600 text-sm">
          {{ errorMessage }}
        </p>

        <UButton
          type="submit"
          block
          size="xl"
          :loading="isVerifying"
          :disabled="isVerifying || code.length !== 6 || !email"
          class="bg-[#E74B0C] hover:bg-[#cf4209] text-white"
        >
          Verify email
        </UButton>
      </form>

      <p class="text-sm text-[#535862] mt-6 text-center">
        Your verification code expires after 15 minutes.
      </p>

      <NuxtLink
        to="/auth/login"
        class="text-[#E74B0C] hover:underline mt-5"
      >
        Back to login
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

const API_BASE_URL = "https://localhost:44329";

const route = useRoute();
const router = useRouter();

const email = ref(
  typeof route.query.email === "string"
    ? route.query.email
    : ""
);

const code = ref("");
const isVerifying = ref(false);
const errorMessage = ref("");

async function verifyCode() {
  errorMessage.value = "";

  if (!email.value) {
    errorMessage.value = "Your email address is missing. Please register again.";
    return;
  }

  if (!/^\d{6}$/.test(code.value)) {
    errorMessage.value = "Please enter a valid six-digit code.";
    return;
  }

  isVerifying.value = true;

  try {
    const response: any = await $fetch(
      `${API_BASE_URL}/api/auth/verify-registration`,
      {
        method: "POST",
        credentials: "include",
        body: {
          email: email.value,
          code: code.value
        }
      }
    );

    const destination = response?.destination || "/dashboard";

    await router.replace(destination);
  } catch (error: any) {
    errorMessage.value =
      error?.data?.message ||
      error?.data?.title ||
      "Verification failed. Please check your code and try again.";
  } finally {
    isVerifying.value = false;
  }
}
</script>
