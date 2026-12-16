<template>
  <div class="registration-layout">
    <main class="registration-main">
      <header>
        <NuxtLink to="/" aria-label="Family iDee home"><AppLogo decorative /></NuxtLink>
        <NuxtLink v-if="signingIn" to="/auth/signup">Create an account</NuxtLink>
        <NuxtLink v-else to="/auth/login">Sign in</NuxtLink>
      </header>
      <div class="registration-content"><slot /></div>
      <div v-if="!signingIn" class="progress-row">
        <span>Step {{ step }} of 4</span>
        <progress :value="step" max="4" aria-label="Signup progress" />
        <span>{{ step * 25 }}%</span>
      </div>
    </main>
    <aside class="family-art" aria-label="Family totems">
      <div class="totem-canvas" aria-hidden="true">
        <div class="branch branch-left" />
        <div class="branch branch-right" />
        <img v-for="(key, index) in featured" :key="key" :src="totemImage(key)" alt=""
          :style="position[index]" class="totem" />
      </div>
      <div class="art-caption">
        <h2>A place for your family story</h2>
        <p>Keep the names, places and totems that connect your family.</p>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { useState } from '#app'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { totemImage } from '~/utils/totemCatalog'

const route = useRoute()
const signingIn = computed(() => route.meta.authMode === 'login')
const current = useState('registration-step', () => 1)
const step = computed(() => route.path.startsWith('/auth/verify') ? 2 : current.value)
const featured = ['ndlovu', 'iMpala', 'uKhozi', 'iBhubesi', 'ngwenya', 'iNyathi']
const position = [
  { left: '52%', top: '27%', width: '20%' }, { left: '20%', top: '36%', width: '11%' },
  { left: '78%', top: '18%', width: '12%' }, { left: '23%', top: '70%', width: '18%' },
  { left: '77%', top: '62%', width: '14%' }, { left: '49%', top: '51%', width: '12%' },
]
</script>

<style scoped>
.registration-layout { --registration-accent: var(--color-terracotta-500); min-height: 100dvh; display: grid; grid-template-columns: minmax(0,1fr) minmax(0,.92fr); color: #1a1206; background: #fff; }
.registration-main { display: flex; min-width: 0; flex-direction: column; gap: 2rem; width: min(100%, 42rem); margin-inline: auto; padding: clamp(1.25rem,4.5vw,4.5rem); }
header, .progress-row { display: flex; justify-content: space-between; align-items: center; gap: .75rem; }
header a:last-child { color: var(--registration-accent); font-size: .875rem; font-weight: 650; }
header a:last-child:hover { text-decoration: underline; }
.registration-content { flex: 1; display: grid; align-content: center; }
.registration-content :deep(.auth-title) { font-weight: 750; font-size: clamp(1.75rem, 3vw, 2.6rem); line-height: 1.1; letter-spacing: -.045em; }
.registration-content :deep(.auth-title-welcome) { font-size: clamp(2.4rem, 5vw, 4.45rem); max-width: 11ch; }
.registration-content :deep(.auth-title em) { color: var(--registration-accent); }
.registration-content :deep(.auth-intro) { margin: .75rem 0 1.55rem; line-height: 1.55; color: var(--portal-muted); }
.registration-content :deep(.auth-primary) { border-radius: 999px; padding: .65rem 1.15rem; color: #fff; background: var(--registration-accent); }
.registration-content :deep(.auth-primary:hover:enabled) { background: var(--color-terracotta-700); }
.registration-content :deep(.auth-link) { color: var(--color-terracotta-700); text-underline-offset: .17em; }
.registration-content :deep(.auth-link:hover) { text-decoration: underline; }
.progress-row { color: #6e5e4a; font-size: .78rem; white-space: nowrap; }
.progress-row progress { appearance: none; width: 100%; height: .3rem; border: 0; border-radius: 1rem; background: #e8ded1; }
.progress-row progress::-webkit-progress-bar { border-radius: 1rem; background: #e8ded1; }
.progress-row progress::-webkit-progress-value { border-radius: 1rem; background: var(--registration-accent); }
.progress-row progress::-moz-progress-bar { border-radius: 1rem; background: var(--registration-accent); }
.family-art { min-width: 0; position: sticky; top: 0; height: 100dvh; min-height: 31rem; background: #f3eee3; padding: 1.5rem; display: grid; isolation: isolate; align-items: end; }
.totem-canvas { position: absolute; z-index: -1; inset: 1.5rem; border: 1px solid #fff; border-radius: 1.75rem; overflow: hidden; background: linear-gradient(155deg,#fffdf9,#ede5d5); }
.totem { position: absolute; height: auto; transform: translate(-50%,-50%); border-radius: 50%; filter: drop-shadow(0 7px 12px #51351d29); }
.branch { position: absolute; border: solid #b9ab91; border-width: 1px 0 0 1px; border-radius: 50%; width: 48%; height: 38%; }
.branch-left { left: 12%; top: 27%; transform: rotate(-26deg); }
.branch-right { left: 35%; top: 32%; transform: rotate(50deg); }
.art-caption { margin: .75rem; padding: clamp(1rem,3vw,2rem); border: 1px solid #fff; border-radius: 1.4rem; background: #fffdf6ed; box-shadow: 0 12px 24px #6b5d4320; }
.art-caption h2 { font-weight: 730; font-size: clamp(1.4rem, 2.7vw, 2.5rem); line-height: 1.1; }
.art-caption p { color: #5c4b36; margin-top: .65rem; }
@media (max-width: 820px) { .registration-layout { grid-template-columns: 1fr; } .family-art { display: none; } .registration-main { min-height: 100dvh; } }
</style>
