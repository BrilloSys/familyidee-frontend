<template>
  <aside class="launch-totems" aria-labelledby="launch-totems-label">
    <p id="launch-totems-label">Explore clan totems</p>
    <ul class="grid grid-cols-4 gap-1">
      <li v-for="totem in featuredTotems" :key="totem.vernac" class="min-w-0">
        <UPopover :content="popoverContent" :ui="popoverUi">
          <button type="button" class="totem-trigger" :aria-label="`${totem.vernac} (${totem.englishName})`">
            <img :src="totemImage(totem.vernac)" alt="" width="56" height="56" />
            {{ totem.vernac }}
          </button>

          <template #content="{ close }">
            <div class="space-y-4 p-4 text-(--portal-ink)">
              <div class="flex items-center gap-3">
                <img class="public-page-enter size-14 shrink-0" :src="totemImage(totem.vernac)" alt="" width="56" height="56" />
                <div class="flex-1">
                  <h2 class="text-2xl leading-tight font-semibold text-(--portal-brand)">
                    {{ totem.vernac }}
                  </h2>
                  <p class="text-sm text-(--portal-muted)">{{ totem.englishName }}</p>
                </div>
                <button
                  type="button"
                  class="totem-close inline-flex size-11 shrink-0 items-center justify-center rounded-full text-(--portal-muted) hover:bg-(--portal-hover)"
                  aria-label="Close totem details"
                  @click="close()"
                >
                  <X :size="18" aria-hidden="true" />
                </button>
              </div>
              <p class="text-sm leading-relaxed">{{ totem.description }}</p>
              <a
                :href="totem.source.url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1 text-xs font-semibold text-(--portal-brand) underline underline-offset-4"
              >
                {{ totem.source.name }}
                <ArrowUpRight :size="13" aria-hidden="true" />
              </a>
            </div>
          </template>
        </UPopover>
      </li>
    </ul>
  </aside>
</template>

<script setup lang="ts">
import { ArrowUpRight, X } from 'lucide-vue-next'
import { builtInTotems, totemImage } from '~/utils/totemCatalog'

interface TotemDetails {
  description: string
  source: { name: string; url: string }
}

const nationalMuseum = {
  name: 'National Museum, Bloemfontein',
  url: 'https://nationalmuseumpublications.co.za/totems-and-their-cultural-significance-in-south-africa/',
}

const featuredDetails: Partial<Record<string, TotemDetails>> = {
  ndlovu: {
    description: 'The Batloung clan honours the elephant as its totem. The elephant also lends its name to Ndlovukazi, an AmaZulu royal title.',
    source: nationalMuseum,
  },
  iBhubesi: {
    description: 'Among the AmaZulu, the lion is associated with kingship. Ingonyama, another word for lion, is a title used for a Zulu king.',
    source: nationalMuseum,
  },
  uKhozi: {
    description: 'Across southern Africa, the African Fish Eagle watches from perches beside rivers and lakes, then dives to catch fish.',
    source: {
      name: 'BirdLife South Africa',
      url: 'https://www.birdlife.org.za/red-data-book/red-list/african-fish-eagle/',
    },
  },
  iMpala: {
    description: 'Impalas graze and browse where grassland meets woodland. When startled, a herd’s leaps help the animals stay together and evade predators.',
    source: {
      name: 'African Wildlife Foundation',
      url: 'https://www.awf.org/index.php/wildlife-conservation/impala',
    },
  },
}

const featuredTotems = builtInTotems.flatMap(totem => {
  const detail = featuredDetails[totem.vernac]
  return detail ? [{ ...totem, ...detail }] : []
})

const popoverContent = { side: 'top' as const, sideOffset: 10, collisionPadding: 12 }
const popoverUi = {
  content: [
    'z-50 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-[#fffaf4] shadow-xl ring-(--portal-border-strong)',
    'motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none',
  ],
}
</script>

<style scoped>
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

.totem-trigger {
  display: grid;
  width: 100%;
  justify-items: center;
  gap: 0.3rem;
  padding: 0.4rem 0.125rem;
  border: 1px solid var(--portal-border);
  border-radius: 0.75rem;
  background-color: #fffaf4;
  color: var(--portal-brand);
  cursor: pointer;
  font-size: 0.725rem;
  font-weight: 650;
}

.totem-trigger img {
  width: clamp(2.3rem, 9vw, 2.85rem);
  height: auto;
}

.totem-trigger:is(:hover, :focus-visible, [data-state='open']) {
  border-color: var(--portal-border-strong);
  background-color: var(--portal-active);
}

.totem-trigger:focus-visible,
.totem-close:focus-visible {
  outline: 2px solid var(--portal-accent);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: no-preference) {
  .totem-trigger {
    transition: background-color 160ms ease-out, border-color 160ms ease-out;
  }

  .totem-trigger img {
    transition: transform 180ms ease-out;
  }

  .totem-trigger:is(:hover, :focus-visible, [data-state='open']) img {
    transform: translateY(-3px) scale(1.06);
  }
}
</style>
