
<template>
  <section class="public-page-enter space-y-4">

      <h1 class="text-3xl font-semibold text-[#1a1206]">
        Verify your email
      </h1>

      <p class="text-[#5c4b36]">
        We've sent a six-digit verification code to
        <strong>{{ email }}</strong>.
        Enter it below to continue. The code expires in 10 minutes.
      </p>

      <p v-if="developmentCode" class="text-sm text-[#5c4b36]">Development verification code <strong>{{ developmentCode }}</strong></p>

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

      <NuxtLink
        :to="{ path: '/auth/signup', query: { email, invited: route.query.invited, step: 'profile' } }"
        class="inline-block text-[#9e380f] hover:underline"
      >
        Request another code
      </NuxtLink>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { clearLeafDraft } from "~/features/onboarding/draft";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();
const developmentCode = useState<string | null>("registration-development-code", () => null);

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
      "/api/auth/verify-registration",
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

    developmentCode.value = null;
    if (destination === "/onboarding") {
      await router.replace({ path: "/onboarding", query: { step: "heritage" } });
    } else {
      clearLeafDraft();
      await router.replace(destination);
    }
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
