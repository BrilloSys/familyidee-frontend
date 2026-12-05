<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  avatarUrl?: string | null;
  title: string;
  eventLabel: string;
  dateLabel: string;
  daysUntil: number;
}>();

const countdownText = computed(() => {
  if (props.daysUntil === 0) return "Today";
  if (props.daysUntil === 1) return "Tomorrow";
  if (props.daysUntil < 14) return `In ${props.daysUntil} days`;
  const weeks = Math.round(props.daysUntil / 7);
  return `In ${weeks} wk${weeks === 1 ? "" : "s"}`;
});
</script>

<template>
  <div class="px-4 flex items-center justify-between gap-3">
    <div class="flex items-center gap-3 min-w-0">
      <UAvatar
        :src="avatarUrl || `https://i.pravatar.cc/40?u=${encodeURIComponent(title)}`"
        :alt="title"
        size="sm"
      />
      <div class="min-w-0">
        <p class="text-sm font-medium text-[#1F1A14] truncate">
          {{ title }}
        </p>
        <p class="text-xs text-[#6B5D43] truncate">
          {{ dateLabel }} · {{ eventLabel }}
        </p>
      </div>
    </div>

    <UBadge
      :color="daysUntil === 0 ? 'primary' : 'neutral'"
      variant="soft"
      class="shrink-0 text-[11px]"
    >
      {{ countdownText }}
    </UBadge>
  </div>
</template>