<template>
  <div class="flex justify-between items-center h-screen p-5">
    <div
      v-if="showCreateAccountFields"
      class="h-full w-full md:w-3/5 relative flex items-center justify-center"
    >
      <div
        @click="showCreateAccountFields = false"
        class="absolute cursor-pointer top-5 left-5 flex justify-start gap-x-2"
      >
        <ArrowLeft color="#535862" /> <span class="text-[#535862]">Back</span>
      </div>

      <div
        class="w-full md:w-2/3 px-5 md:px-0 2xl:px-36 flex flex-col items-center justify-center mt-28 md:mt-0"
      >
        <img src="/images/Vector.svg" class="w-10 mb-8" />

        <h1 class="text-3xl font-semibold mb-5 text-[#181D27]">
          Create an account
        </h1>
        <p class="text-[#535862] mb-7.5">Start your 30-day free trial.</p>

        <form @submit.prevent="onRegisterUser">
          <div
            class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-1 gap-5 w-full"
          >
            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Name <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Enter your name"
                size="xl"
                class="w-full mt-1.5"
                v-model="formDetails.firstName"
              />
            </div>

            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Surname <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Enter your surname"
                size="xl"
                class="w-full mt-1.5"
                v-model="formDetails.lastName"
              />
            </div>

            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Email <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Enter your email"
                size="xl"
                class="w-full mt-1.5"
                v-model="formDetails.email"
              />
            </div>

            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Phone Number <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Enter your phone number"
                size="xl"
                v-model="formDetails.phoneNumber"
                class="w-full mt-1.5"
              />
            </div>

            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Password <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Enter your password"
                size="xl"
                class="w-full mt-1.5"
                type="password"
                v-model="formDetails.password"
              />
            </div>

            <div>
              <p class="text-xs text-[#414651] 2xl:text-base">
                Confirm Password <span class="text-red-400">*</span>
              </p>
              <UInput
                placeholder="Confirm your password"
                size="xl"
                v-model="formDetails.confirPassword"
                type="password"
                class="w-full mt-1.5"
              />
            </div>
          </div>

          <div class="flex flex-col justify-start items-center gap-3 w-full">
            <div class="flex justify-between items-center mt-7.5 w-full">
              <UCheckbox label="Remember for 30 days" />

              <NuxtLink
                to="/auth/forgot-password"
                class="text-sm md:text-base text-[#414651]"
              >
                Forgot password
              </NuxtLink>
            </div>

            <UButton
              type="submit"
              :class="[
                'rounded-md p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center transition-colors duration-200',
                disableButton
                  ? 'bg-gray-300! cursor-not-allowed text-white'
                  : 'bg-[#E74B0C] hover:bg-[#cf4209] text-white',
              ]"
              :disabled="disableButton"
            >
              Get Started
            </UButton>

            <UButton
              color="neutral"
              variant="outline"
              label="Sign up with Google"
              @click="handleSocialLogin('Google')"
              class="w-full flex justify-center text-[#414651] py-2.5 gap-x-2"
            >
              <template #leading>
                <img src="/images/google-icon.svg" class="w-5 h-5" />
              </template>
            </UButton>
          </div>
        </form>

        <p class="my-5 text-[#535862]">
          Already have an account?
          <NuxtLink to="/auth/login" class="text-[#E74B0C] hover:underline"
            >Sign in</NuxtLink
          >
        </p>
      </div>
    </div>

    <div
      v-else
      class="h-full w-full md:w-3/5 relative flex items-center justify-center"
    >
      <NuxtLink
        @click="resetFormValues()"
        to="/"
        class="absolute top-5 left-5 flex justify-start gap-x-2"
      >
        <ArrowLeft color="#535862" /> <span class="text-[#535862]">Back</span>
      </NuxtLink>

      <div
        class="w-full md:w-2/3 px-5 md:px-16 2xl:px-36 flex flex-col items-center justify-center"
      >
        <img src="/images/Vector.svg" class="w-10 mb-8" />

        <h1 class="text-3xl font-semibold text-[#181D27] mb-5">
          Create an account
        </h1>
        <p class="text-[#535862] mb-7.5">Start your 30-day free trial.</p>

        <div class="space-y-2.5 w-full">
          <UButton
            color="neutral"
            variant="outline"
            label="Sign up with Google"
            @click="handleSocialLogin('Google')"
            class="w-full flex justify-center py-2.5 gap-x-2 text-[#414651]"
          >
            <template #leading>
              <img src="/images/google-icon.svg" class="w-5 h-5" />
            </template>
          </UButton>

          <UButton
            color="neutral"
            variant="outline"
            label="Sign up with Facebook"
            @click="handleSocialLogin('Facebook')"
            class="w-full flex justify-center py-2.5 gap-x-2 text-[#414651]"
          >
            <template #leading>
              <img src="/images/facebook-icon.svg" class="w-5 h-5" />
            </template>
          </UButton>

          <UButton
            color="neutral"
            variant="outline"
            label="Sign up with Apple"
            @click="handleSocialLogin('Apple')"
            class="w-full flex justify-center py-2.5 gap-x-2 text-[#414651]"
          >
            <template #leading>
              <img src="/images/apple-icon.svg" class="w-5 h-5" />
            </template>
          </UButton>
        </div>

        <USeparator label="OR" class="my-7.5 text-[#535862]" />

        <div class="flex flex-col justify-start items-center gap-3 w-full">
          <UInput
            v-model="formDetails.email"
            placeholder="Enter your email"
            size="xl"
            class="w-full"
          />
          <UButton
            :disabled="disableGetStartedInitialButton"
            @click="showCreateAccountFields = true"
            :class="[
              'rounded-md p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center transition-colors duration-200',
              disableGetStartedInitialButton
                ? 'bg-gray-300! cursor-not-allowed text-white'
                : 'bg-[#E74B0C] hover:bg-[#cf4209] text-white',
            ]"
            >Get Started</UButton
          >
        </div>

        <p class="my-5 text-[#535862]">
          Already have an account?
          <NuxtLink to="/auth/login" class="text-[#E74B0C] hover:underline"
            >Log in</NuxtLink
          >
        </p>
      </div>
    </div>

    <div class="rounded-md h-full w-2/5 hidden md:block">
      <img
        src="/images/create.jpg"
        class="w-full rounded-xl h-full object-cover"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from "lucide-vue-next";
import { computed, ref } from "vue";
import { authApiFactory } from "../api";
import { useRouter } from "vue-router";
import { useToast } from "#imports";

const showCreateAccountFields = ref<boolean>(false);
const toast   = useToast();

const formDetails = ref({
  email: "",
  password: "",
  confirPassword: "",
  firstName: "",
  lastName: "",
  phoneNumber: "",
});

function isValidEmail(email: string) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

const { mutate: register, isPending: isRegistering } =
  authApiFactory.mutations.useRegister({
    options: {
      onSuccess(response: any): void {
        const firstName =
          response?.firstName ??
          response?.data?.firstName ??
          "there";

        toast.add({
          title: "Account created!",
          description: `Welcome, ${firstName}! Let's set up your totems.`,
          color: "success",
        });
        resetFormValues();
        router.push("/onboarding");
      },
      onError(error: any): void {
        console.error("Registration error:", error);
        const exactMessage = extractErrorMessage(error);

        toast.add({
          title: "Registration Failed",
          description: exactMessage,
          color: "error",
        });
      },
    },
  });


const disableGetStartedInitialButton = computed<boolean>((): boolean => {
  if (formDetails.value.email.trim().length === 0) {
    return true;
  }

  if (!isValidEmail(formDetails.value.email)) {
    return true;
  }

  return false;
});

const API_BASE_URL = "https://localhost:44329"; 

function handleSocialLogin(provider: "Google" | "Facebook" | "Apple"): void {
  const returnUrl = encodeURIComponent(`${window.location.origin}/dashboard`);
  window.location.href = `${API_BASE_URL}/api/auth/external-login?provider=${provider}&returnUrl=${returnUrl}`;
}

const disableButton = computed<boolean>((): boolean => {
  if (
    formDetails.value.firstName.trim().length === 0 ||
    formDetails.value.lastName.trim().length === 0 ||
    formDetails.value.confirPassword.trim().length === 0 ||
    formDetails.value.phoneNumber.trim().length === 0 ||
    formDetails.value.email.trim().length === 0 ||
    formDetails.value.password.trim().length === 0
  ) {
    return true;
  }

  if (
    formDetails.value.password.trim() !==
    formDetails.value.confirPassword.trim()
  ) {
    return true;
  }

  return false;
});

function resetFormValues(): void {
  formDetails.value.firstName = "";
  formDetails.value.lastName = "";
  formDetails.value.email = "";
  formDetails.value.password = "";
  formDetails.value.phoneNumber = "";
  formDetails.value.confirPassword = "";
}

function onRegisterUser(): void {
  register({
    firstName: formDetails.value.firstName,
    lastName: formDetails.value.lastName,
    email: formDetails.value.email,
    password: formDetails.value.password,
    phoneNumber: formDetails.value.phoneNumber,
  });
}

const router = useRouter(); // Nuxt auto-imports useRouter

function extractErrorMessage(error: any): string {
  const raw = error?.json ?? error?.text ?? error?.message;
  
  let data: any = null;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return raw;
    }
  } else if (typeof raw === "object") {
    data = raw;
  }

  if (!data) {
    return error?.message || "Unable to reach the server. Please check your connection.";
  }

  if (data.errors && typeof data.errors === "object" && !Array.isArray(data.errors)) {
    const messages = Object.values(data.errors).flat() as string[];
    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  if (Array.isArray(data)) {
    const descriptions = data.map((e: any) => e.description || e.message).filter(Boolean);
    if (descriptions.length > 0) {
      return descriptions.join(" ");
    }
  }

  return data.detail || data.message || data.title || "Registration failed. Please check your inputs.";
}

// const { mutate: register, isPending: isRegistering } =
//   authApiFactory.mutations.useRegister({
//     options: {
// onSuccess(response): void {
//   toast.add({
//     title: "Account created!",
//     description: `Welcome, ${response.data.firstName}! You can now sign in.`,
//     color: "success",
//   });
//   resetFormValues();
//   router.push("/auth/login");
// },
//       onError(error: any): void {
//         console.error("Registration error:", error);
//         const exactMessage = extractErrorMessage(error);

//         toast.add({
//           title: "Registration Failed",
//           description: exactMessage,
//           color: "error",
//         });
//       },
//     },
//   });
</script>
