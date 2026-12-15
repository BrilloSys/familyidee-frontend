
<template>
  <section class="public-page-enter">
    <h1 class="auth-title">Welcome back</h1>
    <p class="auth-intro">Sign in to open your family tree.</p>

    <SocialSignInButtons mode="login" separator />

    <form class="space-y-3" @submit.prevent="signIn">
      <UFormField label="Email" required>
        <UInput
          v-model="email"
          required
          type="email"
          autocomplete="username"
          class="w-full"
        />
      </UFormField>

      <UFormField label="Password" required>
        <UInput
          v-model="password"
          required
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          class="w-full"
        >
          <template #trailing>
            <button
              type="button"
              class="auth-link text-xs font-semibold"
              :aria-label="showPassword ? 'Hide password' : 'Show password'"
              @click="showPassword = !showPassword"
            >
              {{ showPassword ? 'Hide' : 'Show' }}
            </button>
          </template>
        </UInput>
      </UFormField>

      <div class="flex flex-wrap items-center justify-between gap-2 py-2">
        <UCheckbox v-model="rememberMe" label="Remember for 30 days" />

        <NuxtLink
          to="/auth/forgot-password"
          class="auth-link text-sm font-medium"
        >
          Forgot password
        </NuxtLink>
      </div>

      <p
        v-if="errorMessage"
        role="alert"
        class="text-sm text-error"
      >
        {{ errorMessage }}
      </p>

      <UButton
        type="submit"
        :loading="isLoading"
        :disabled="isLoading || !email.trim() || !password"
        class="auth-primary"
      >
        Sign in
      </UButton>
    </form>
  </section>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useState, useToast } from "#imports";
import SocialSignInButtons from "../SocialSignInButtons.vue";

const router = useRouter();
const toast = useToast();

const email = ref("");
const password = ref("");
const showPassword = ref(false);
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
    const response = await fetch("/api/auth/login", {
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
      // An unverified account has been sent a fresh verification code.
      if (data?.code === "EmailNotVerified" ||
          data?.requiresEmailVerification === true) {

        toast.add({
          title: "Email verification required",
          description: data?.message ||
            "We've sent a new verification code to your email address.",
          color: "warning"
        });

        await router.push({
          path: "/auth/verify-registration",
          query: {
            email: data?.email || email.value.trim()
          }
        });

        return;
      }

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
</script>
