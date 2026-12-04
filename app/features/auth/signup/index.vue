
<template>
  <div class="flex justify-between items-center h-screen p-5">
    <div
      v-if="showCreateAccountFields"
      class="h-full w-full md:w-3/5 relative flex items-center justify-center"
    >
      <div
        @click="goBackFromForm"
        class="absolute cursor-pointer top-5 left-5 flex justify-start gap-x-2"
      >
        <ArrowLeft color="#535862" />
        <span class="text-[#535862]">Back</span>
      </div>

      <div
        class="w-full md:w-2/3 px-5 md:px-0 2xl:px-36 flex flex-col items-center justify-center mt-28 md:mt-0"
      >
        <img src="/images/Vector.svg" class="w-10 mb-8" />

        <h1 class="text-3xl font-semibold mb-5 text-[#181D27]">
          Create an account
        </h1>

        <p class="text-[#535862] mb-7.5">
          {{ isInvitedRegistration
            ? "Complete your registration to join your family tree."
            : "Start your 30-day free trial."
          }}
        </p>

        <div
          v-if="isInvitedRegistration"
          class="w-full bg-orange-50 border border-orange-200 rounded-md p-3 mb-5 text-sm text-[#535862]"
        >
          Your invitation has been approved! Register using the email address
          provided by your family tree administrator. You will join the
          existing family tree without creating another one.
        </div>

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
                :disabled="isInvitedRegistration"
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
              :loading="isRegistering"
              :class="[
                'rounded-md p-3 md:p-5 md:py-2.5 px-5 w-full flex justify-center items-center transition-colors duration-200',
                disableButton
                  ? 'bg-gray-300! cursor-not-allowed text-white'
                  : 'bg-[#E74B0C] hover:bg-[#cf4209] text-white',
              ]"
              :disabled="disableButton || isRegistering"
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
          <NuxtLink to="/auth/login" class="text-[#E74B0C] hover:underline">
            Sign in
          </NuxtLink>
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
        <ArrowLeft color="#535862" />
        <span class="text-[#535862]">Back</span>
      </NuxtLink>

      <div
        class="w-full md:w-2/3 px-5 md:px-16 2xl:px-36 flex flex-col items-center justify-center"
      >
        <img src="/images/Vector.svg" class="w-10 mb-8" />

        <h1 class="text-3xl font-semibold text-[#181D27] mb-5">
          Create an account
        </h1>

        <p class="text-[#535862] mb-7.5">
          Start your 30-day free trial.
        </p>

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
          >
            Get Started
          </UButton>
        </div>

        <p class="my-5 text-[#535862]">
          Already have an account?
          <NuxtLink to="/auth/login" class="text-[#E74B0C] hover:underline">
            Log in
          </NuxtLink>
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
import { computed, ref, onMounted } from "vue";
import { authApiFactory } from "../api";
import { useRouter, useRoute } from "vue-router";
import { useToast } from "#imports";

const router = useRouter();
const route = useRoute();
const toast = useToast();

const API_BASE_URL = "https://localhost:44329";

const showCreateAccountFields = ref<boolean>(false);

const isInvitedRegistration = computed(
  () => route.query.invited === "true"
);

const formDetails = ref({
  email: "",
  password: "",
  confirPassword: "",
  firstName: "",
  lastName: "",
  phoneNumber: "",
});

onMounted(() => {
  const invitedEmail = route.query.email;

  if (
    isInvitedRegistration.value &&
    typeof invitedEmail === "string"
  ) {
    formDetails.value.email = invitedEmail;
    showCreateAccountFields.value = true;
  }
});

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const disableGetStartedInitialButton = computed<boolean>(() => {
  return (
    formDetails.value.email.trim().length === 0 ||
    !isValidEmail(formDetails.value.email)
  );
});

const disableButton = computed<boolean>(() => {
  const form = formDetails.value;

  return (
    form.firstName.trim().length === 0 ||
    form.lastName.trim().length === 0 ||
    form.confirPassword.trim().length === 0 ||
    form.phoneNumber.trim().length === 0 ||
    form.email.trim().length === 0 ||
    form.password.trim().length === 0 ||
    form.password.trim() !== form.confirPassword.trim()
  );
});

const { mutate: register, isPending: isRegistering } =
  authApiFactory.mutations.useRegister({
    options: {
      onSuccess(response: any): void {
        const firstName =
          response?.firstName ??
          response?.data?.firstName ??
          formDetails.value.firstName ??
          "there";

        const registeredEmail =
          response?.email ??
          response?.data?.email ??
          formDetails.value.email;

        toast.add({
          title: "Account created!",
          description: `Welcome, ${firstName}! Please verify your email to continue.`,
          color: "success",
        });

        // Keep the form values until navigation completes.
        // OTP verification needs the email address.
        router.push({
          path: "/auth/verify-registration",
          query: {
            email: registeredEmail,
            invited: isInvitedRegistration.value ? "true" : "false",
          },
        });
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

function handleSocialLogin(
  provider: "Google" | "Facebook" | "Apple"
): void {
  const returnUrl = encodeURIComponent(
    `${window.location.origin}/dashboard`
  );

  window.location.href =
    `${API_BASE_URL}/api/auth/external-login?provider=${provider}&returnUrl=${returnUrl}`;
}

function resetFormValues(): void {
  if (isInvitedRegistration.value) return;

  formDetails.value = {
    email: "",
    password: "",
    confirPassword: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
  };
}

function goBackFromForm(): void {
  if (isInvitedRegistration.value) {
    return;
  }

  showCreateAccountFields.value = false;
}

function onRegisterUser(): void {
  if (disableButton.value || isRegistering.value) return;

  register({
    firstName: formDetails.value.firstName,
    lastName: formDetails.value.lastName,
    email: formDetails.value.email.trim(),
    password: formDetails.value.password,
    phoneNumber: formDetails.value.phoneNumber,
  });
}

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
    return (
      error?.message ||
      "Unable to reach the server. Please check your connection."
    );
  }

  if (
    data.errors &&
    typeof data.errors === "object" &&
    !Array.isArray(data.errors)
  ) {
    const messages = Object.values(data.errors).flat() as string[];

    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  if (Array.isArray(data)) {
    const descriptions = data
      .map((e: any) => e.description || e.message)
      .filter(Boolean);

    if (descriptions.length > 0) {
      return descriptions.join(" ");
    }
  }

  return (
    data.detail ||
    data.message ||
    data.title ||
    "Registration failed. Please check your inputs."
  );
}
</script>
