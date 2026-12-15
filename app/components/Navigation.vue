<template>
  <header class="border-b border-(--portal-border) bg-(--portal-panel)">
    <UContainer class="flex min-h-18 max-w-6xl items-center justify-between gap-4">
      <NuxtLink to="/" aria-label="Family iDee home">
        <AppLogo decorative />
      </NuxtLink>
      <NuxtLink
        to="/auth/login"
        class="inline-flex min-h-11 items-center rounded-full border border-(--portal-border-strong) px-4 text-sm font-semibold text-(--portal-brand) hover:bg-(--portal-hover)"
      >
        Sign in
      </NuxtLink>
    </UContainer>
  </header>
</template>
