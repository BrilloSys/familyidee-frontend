<template>
  <span class="app-logo" :class="{ 'app-logo--badge': variant === 'badge' }">
    <img
      :src="variant === 'badge' ? '/images/familyidee-badge.png' : '/images/familyidee-wordmark.png'"
      :alt="decorative ? '' : 'Family iDee'"
      width="1563"
      height="1563"
    />
  </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'wordmark' | 'badge'; decorative?: boolean }>(), {
  variant: 'wordmark',
  decorative: false,
})
</script>

<style scoped>
.app-logo {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
  vertical-align: middle;
  width: var(--logo-width, 9rem);
  max-width: 100%;
  aspect-ratio: 1241 / 436;
  overflow: hidden;
}

/* Frame the visible artwork inside the supplied square transparent PNGs. */
.app-logo img {
  position: absolute;
  left: -13.62%;
  top: -137.84%;
  width: 125.95%;
  max-width: none;
  height: auto;
}

.app-logo--badge {
  width: var(--logo-width, 1.4rem);
  aspect-ratio: 436 / 882;
}

.app-logo--badge img {
  left: -132.11%;
  top: -38.21%;
  width: 358.49%;
}
</style>
