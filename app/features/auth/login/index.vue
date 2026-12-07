
<template>
  <div class="flex justify-between items-center h-screen p-5">
    <div class="h-full w-full md:w-3/5 relative flex items-center justify-center">
      <NuxtLink to="/" class="absolute top-5 left-5 flex justify-start gap-x-2">
        <ArrowLeft color="#535862" />
        <span class="text-[#535862]">Back</span>
      </NuxtLink>

      <div class="w-full md:w-2/3 px-5 md:px-16 2xl:px-36 flex flex-col items-center justify-center">
        <img src="/images/Vector.svg" class="w-10 mb-8" />

        <h1 class="text-3xl font-semibold mb-5 text-center text-[#181D27]">
          Welcome back
        </h1>

        <p class="text-[#535862] mb-7.5 text-center">
          Welcome back! Please enter your details.
        </p>

        <form @submit.prevent="signIn" class="flex flex-col gap-5 w-full">
          <div class="w-full">
            <label for="email" class="text-[#414651]">Email</label>
            <UInput
              id="email"
              v-model="email"
              type="email"
              placeholder="Enter your email"
              size="xl"
              class="w-full"
              required
            />
          </div>

          <div class="w-full">
            <label for="password" class="text-[#414651]">Password</label>
            <UInput
              id="password"
              v-model="password"
              type="password"
              placeholder="Enter your password"
              size="xl"
              class="w-full"
              required
            />
          </div>

          <div class="flex justify-between items-center mt-2 w-full">
            <UCheckbox v-model="rememberMe" label="Remember for 30 days" />

            <NuxtLink to="/auth/forgot-password" class="text-sm md:text-base">
              Forgot password
            </NuxtLink>
          </div>

          <p v-if="errorMessage" class="text-sm text-red-600">
            {{ errorMessage }}
          </p>

          <UButton
            type="submit"
            :loading="isLoading"
            :disabled="isLoading || !email.trim() || !password"
            class="bg-[#E74B0C] w-full rounded-md hover:bg-[#cf4209] text-white p-3 md:p-2 px-5 flex justify-center items-center mt-2.5"
          >
            Sign in
          </UButton>
        </form>

        <UButton
          color="neutral"
          variant="outline"
          label="Sign up with Google"
          @click="handleSocialLogin('Google')"
          class="w-full flex justify-center py-2.5 gap-x-2 mt-3 text-[#414651]"
        >
          <template #leading>
            <img src="/images/google-icon.svg" class="w-5 h-5" />
          </template>
        </UButton>

        <p class="my-5 text-[#535862]">
          Don't have an account?
          <NuxtLink to="/auth/signup" class="text-[#E74B0C] hover:underline">
            Sign up
          </NuxtLink>
        </p>
      </div>
    </div>

    <div class="rounded-md hidden md:block h-full w-2/5">
      <img
        src="/images/login.jpg"
        class="w-full rounded-xl h-full object-cover"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from "lucide-vue-next";
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useState, useToast } from "#imports";

const router = useRouter();
const toast = useToast();

const API_BASE_URL = "https://localhost:44329";

const email = ref("");
const password = ref("");
const rememberMe = ref(true);
const isLoading = ref(false);
const errorMessage = ref("");

// Shared authentication state
const authUser = useState<any>("auth-user", () => null);
const authRoles = useState<string[]>("auth-roles", () => []);
const isSuperAdmin = useState<boolean>("is-super-admin", () => false);

async function signIn() {
  if (isLoading.value) return;

  isLoading.value = true;
  errorMessage.value = "";

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: email.value.trim(),
        password: password.value,
        rememberMe: rememberMe.value
      })
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message ||
        data?.detail ||
        data?.title ||
        "Unable to sign in. Please check your email and password."
      );
    }

    // Save the authenticated user and role information.
    authUser.value = data?.user ?? data?.data?.user ?? null;

    authRoles.value =
      data?.roles ?? data?.data?.roles ?? [];

    isSuperAdmin.value =
      data?.isSuperAdmin === true ||
      data?.data?.isSuperAdmin === true;

    // Super Admins use the office administration area.
    // Other users retain their existing destination.
    const destination = isSuperAdmin.value
      ? "/office-admin"
      : (
          data?.destination ||
          data?.data?.destination ||
          "/dashboard"
        );

    toast.add({
      title: "Welcome back!",
      description: isSuperAdmin.value
        ? "You have signed in as a Super Admin."
        : "You have signed in successfully.",
      color: "success"
    });

    await router.replace(destination);

  } catch (error: any) {
    console.error("Login error:", error);

    errorMessage.value =
      error?.message || "Unable to sign in. Please try again.";

  } finally {
    isLoading.value = false;
  }
}

function handleSocialLogin(provider: "Google" | "Facebook" | "Apple") {
  const returnUrl = encodeURIComponent(
    `${window.location.origin}/dashboard`
  );

  window.location.href =
    `${API_BASE_URL}/api/auth/external-login?provider=${provider}&returnUrl=${returnUrl}`;
}
</script>
