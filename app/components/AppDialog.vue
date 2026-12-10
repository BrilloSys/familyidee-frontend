<template>
  <UModal v-model:open="open" :title="title" :description="description"
    :dismissible="!busy" :close="close && !busy" :ui="ui">
    <template v-if="$slots.default" #default><slot /></template>
    <template v-if="$slots.title" #title><slot name="title" /></template>
    <template v-if="close && !busy" #close>
      <button type="button" class="family-dialog-close" aria-label="Close dialog"><X :size="19" aria-hidden="true" /></button>
    </template>
    <template v-if="$slots.body" #body><slot name="body" /></template>
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </UModal>
</template>

<script setup lang="ts">
import { X } from 'lucide-vue-next'

const open = defineModel<boolean>('open', { default: false })
const props = withDefaults(defineProps<{
  title: string
  description?: string
  size?: 'small' | 'medium' | 'large' | 'preview'
  busy?: boolean
  close?: boolean
}>(), { size: 'medium', close: true })

const theme = useState('family-explorer-theme', () => 'familyid')
const ui = computed(() => ({
  content: ['family-dialog', 'family-dialog-' + props.size, theme.value === 'heritage' && 'family-dialog-heritage'].filter(Boolean).join(' '),
  overlay: 'family-dialog-overlay',
}))
</script>

<style>
.family-dialog-overlay {
  background: rgb(31 24 17 / 44%);
  backdrop-filter: blur(3px);
}

.family-dialog {
  --dialog-width: 38rem;
  --dialog-padding: clamp(1rem, 3vw, 1.65rem);
  --portal-ink: #20170e;
  --portal-muted: #645a4b;
  --portal-sidebar: #fff;
  --portal-border: #eae2d7;
  --portal-hover: #f7f4ef;
  --portal-active: #faece5;
  --portal-accent: #a93511;
  --ui-bg: #fff;
  --ui-bg-elevated: #f7f4ef;
  --ui-text: var(--portal-ink);
  --ui-text-highlighted: var(--portal-ink);
  --ui-text-muted: var(--portal-muted);
  --ui-border: var(--portal-border);
  width: min(var(--dialog-width), calc(100vw - 1.5rem));
  max-width: none;
  max-height: min(52rem, calc(100dvh - 1.5rem));
  border: 1px solid var(--portal-border);
  border-radius: 1.15rem;
  background: var(--portal-sidebar);
  color: var(--portal-ink);
  box-shadow: 0 22px 72px rgb(39 27 12 / 22%);
  overflow: hidden;
}

.family-dialog-heritage {
  --portal-ink: #251c13;
  --portal-muted: #66563e;
  --portal-sidebar: #fffcf6;
  --portal-border: #e4d8bf;
  --portal-hover: #f6efe2;
  --portal-active: #f5e6d6;
}

.family-dialog-small { --dialog-width: 29rem; }
.family-dialog-large { --dialog-width: 44rem; }
.family-dialog-preview { --dialog-width: 59rem; }

.family-dialog > [data-slot='header'] {
  flex-shrink: 0;
  min-height: 0;
  padding: 1.15rem calc(var(--dialog-padding) + 2.25rem) 1rem var(--dialog-padding);
  border-color: var(--portal-border);
}

.family-dialog > [data-slot='header'] [data-slot='title'] {
  font-family: var(--font-sans);
  font-size: clamp(1.2rem, 3vw, 1.5rem);
  font-weight: 725;
  line-height: 1.2;
  letter-spacing: -.025em;
  overflow-wrap: anywhere;
}

.family-dialog-heritage > [data-slot='header'] [data-slot='title'] {
  font-family: var(--font-display);
}

.family-dialog > [data-slot='header'] [data-slot='description'] {
  color: var(--portal-muted);
  overflow-wrap: anywhere;
}

.family-dialog-close {
  position: absolute;
  display: grid;
  place-items: center;
  width: 2.35rem;
  height: 2.35rem;
  top: .75rem;
  inset-inline-end: .75rem;
  border-radius: 50%;
  color: var(--portal-muted);
}

.family-dialog-close:hover { background: var(--portal-hover); }

.family-dialog > [data-slot='body'] {
  min-height: 0;
  padding: var(--dialog-padding);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--portal-border) transparent;
}

.family-dialog > [data-slot='footer'] {
  flex-shrink: 0;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: .55rem;
  border-color: var(--portal-border);
  padding: .85rem var(--dialog-padding);
  background: var(--portal-sidebar);
}

.family-dialog .dialog-primary {
  border-radius: 999px;
  padding-inline: 1rem;
  background: var(--portal-accent);
  color: white;
}

.family-dialog .dialog-primary:hover:enabled { background: #862a0d; }
</style>
