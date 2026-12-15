<template>
  <div class="launch-page">
    <Navigation />

    <main class="launch-main">
      <UContainer class="public-page-enter max-w-6xl">
        <section class="launch-hero" aria-labelledby="launch-heading">
          <div class="launch-copy">
            <h1 id="launch-heading">
              A home for your <em>family’s story.</em>
            </h1>
            <p class="launch-intro">
              Build a private family tree, share memories, and pass down your clan’s heritage.
            </p>

            <div v-if="secondsRemaining > 0" class="launch-countdown">
              <p class="launch-date">
                Launching <time :datetime="launchDateTime">5 January 2027</time>
                <span>Midnight SAST</span>
              </p>
              <div role="timer" aria-label="Time until launch">
                <dl class="countdown-units">
                  <div v-for="unit in countdown" :key="unit.label" class="countdown-unit">
                    <dt>{{ unit.label }}</dt>
                    <dd>{{ String(unit.value).padStart(2, '0') }}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <NuxtLink v-else class="launch-cta" to="/auth/signup">
              Create your family tree
              <ArrowRight :size="18" aria-hidden="true" />
            </NuxtLink>
          </div>

          <div class="launch-visual">
            <img
              class="launch-photo"
              src="/images/family-launch.webp"
              width="1122"
              height="1402"
              fetchpriority="high"
              alt="Three generations looking through a family photo album together"
            />
            <aside class="launch-totems" aria-labelledby="launch-totems-label">
              <p id="launch-totems-label">Clan totems</p>
              <ul>
                <li v-for="totem in featuredTotems" :key="totem.vernac">
                  <img :src="totemImage(totem.vernac)" :alt="totem.englishName" width="56" height="56" />
                  {{ totem.vernac }}
                </li>
              </ul>
            </aside>
          </div>
        </section>
      </UContainer>
    </main>

    <Footer :policy="policyData?.policy" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { useSeoMeta } from '#imports'
import { useSignupPolicy } from '~/composables/useSignupPolicy'
import { builtInTotems, totemImage } from '~/utils/totemCatalog'

const { data: policyData } = useSignupPolicy()
const featuredTotems = builtInTotems.filter(totem => ['ndlovu', 'iBhubesi', 'uKhozi', 'iMpala'].includes(totem.vernac))
const launchDateTime = '2027-01-05T00:00:00+02:00'
const launchTimestamp = Date.parse(launchDateTime)
const secondsRemaining = ref(secondsUntilLaunch())
let timer: number | undefined

const countdown = computed(() => {
  const seconds = secondsRemaining.value
  return [
    { label: 'Days', value: Math.floor(seconds / 86400) },
    { label: 'Hours', value: Math.floor(seconds / 3600) % 24 },
    { label: 'Minutes', value: Math.floor(seconds / 60) % 60 },
    { label: 'Seconds', value: seconds % 60 },
  ]
})

function secondsUntilLaunch() {
  return Math.max(0, Math.ceil((launchTimestamp - Date.now()) / 1000))
}

onMounted(() => {
  secondsRemaining.value = secondsUntilLaunch()
  if (secondsRemaining.value === 0) return

  timer = window.setInterval(() => {
    secondsRemaining.value = secondsUntilLaunch()
    if (secondsRemaining.value === 0) window.clearInterval(timer)
  }, 1000)
})

onUnmounted(() => window.clearInterval(timer))

useSeoMeta({
  title: 'Family iDee | Private family trees and memories',
  description: 'Build a private family tree, share memories, and preserve your clan’s heritage with Family iDee.',
})
</script>

<style scoped>
.launch-page {
  display: flex;
  min-height: 100svh;
  flex-direction: column;
  background: #fffaf4;
  color: var(--portal-ink);
}

.launch-main {
  display: flex;
  flex: 1;
  align-items: center;
  background: radial-gradient(ellipse at 90% 70%, var(--color-terracotta-100), transparent 66%);
}

.launch-hero {
  display: grid;
  align-items: center;
  gap: clamp(2rem, 5.5vw, 5rem);
  padding-block: clamp(2.5rem, 5vw, 4.5rem);
}

.launch-copy h1 {
  color: var(--portal-ink);
  font-size: clamp(2.45rem, 5vw, 4.1rem);
  font-weight: 640;
  letter-spacing: -0.045em;
  line-height: 1.02;
  text-wrap: balance;
}

.launch-copy h1 em {
  display: block;
  color: var(--portal-brand);
  font-style: normal;
}

.launch-intro {
  max-width: 38ch;
  margin-top: 1.25rem;
  color: var(--portal-muted);
  font-size: clamp(1rem, 1.55vw, 1.2rem);
  line-height: 1.65;
}

.launch-countdown {
  max-width: 28rem;
  margin-top: clamp(1.65rem, 3.6vw, 2.5rem);
}

.launch-date {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.4rem;
  margin-bottom: 0.75rem;
  color: var(--portal-brand);
  font-size: 0.925rem;
  font-weight: 700;
}

.launch-date span {
  margin-inline-start: auto;
  color: var(--portal-muted);
  font-size: 0.8rem;
  font-weight: 500;
}

.countdown-units {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  padding-block: 0.9rem;
  border: 1px solid var(--portal-border);
  border-radius: 1rem;
  background-color: var(--portal-panel);
  box-shadow: 0 3px 10px rgb(84 40 15 / 5%);
}

.countdown-unit {
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 0.15rem;
}

.countdown-unit + .countdown-unit {
  border-inline-start: 1px solid var(--portal-border);
}

.countdown-unit dd {
  color: var(--portal-brand);
  font-size: clamp(1.65rem, 3.4vw, 2.45rem);
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
}

.countdown-unit dt {
  color: var(--portal-muted);
  font-size: clamp(0.7rem, 1.4vw, 0.825rem);
  font-weight: 600;
}

.launch-cta {
  display: inline-flex;
  min-height: 2.85rem;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.75rem;
  padding: 0.65rem 1.2rem;
  border-radius: 999px;
  background-color: var(--portal-accent);
  color: #fff;
  font-weight: 700;
}

.launch-cta:hover {
  background-color: var(--portal-accent-hover);
}

.launch-visual {
  display: grid;
  justify-items: center;
}

.launch-photo {
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  border-radius: clamp(1rem, 2vw, 1.75rem);
  background-color: var(--color-terracotta-200);
  box-shadow: 0 16px 48px rgb(84 40 15 / 12%);
  object-fit: cover;
}

.launch-totems {
  position: relative;
  width: min(calc(100% - 1.5rem), 22rem);
  margin-top: -2rem;
  padding: 0.75rem 0.6rem;
  border: 1px solid var(--portal-border);
  border-radius: 1rem;
  background-color: var(--portal-panel);
  box-shadow: 0 6px 22px rgb(84 40 15 / 10%);
  text-align: center;
}

.launch-totems p {
  margin-bottom: 0.55rem;
  color: var(--portal-brand);
  font-size: 0.8rem;
  font-weight: 700;
}

.launch-totems ul {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.launch-totems li {
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  color: var(--portal-muted);
  font-size: 0.725rem;
  font-weight: 600;
}

.launch-totems img {
  width: clamp(2.3rem, 9vw, 2.85rem);
  height: auto;
}

@media (min-width: 48rem) {
  .launch-hero {
    grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr);
  }

  .launch-copy h1 {
    text-wrap: initial;
  }

  .launch-photo {
    aspect-ratio: 0.94;
  }
}
</style>
