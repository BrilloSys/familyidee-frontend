<template>
  <div class="connection-details">
    <h3>{{ connection.label }}</h3>
    <div class="detail-people">
      <button type="button" @click="$emit('person', connection.fromPersonId)">{{ fromName }}</button>
      <span aria-hidden="true">·</span>
      <button type="button" @click="$emit('person', connection.toPersonId)">{{ toName }}</button>
    </div>
    <div v-if="sharedParents?.length" class="shared-parent-basis">
      <p>{{ sharedParents.length === 1 ? 'Shown through a shared parent' : 'Shown through shared parents' }}</p>
      <span>{{ sharedParents.length === 1 ? 'Shared parent' : 'Shared parents' }}</span>
      <strong>{{ sharedParents.map(parent => parent.name).join(', ') }}</strong>
    </div>
    <dl>
      <template v-for="fact in facts" :key="fact.label">
        <div v-if="fact.value"><dt>{{ fact.label }}</dt><dd>{{ fact.value }}</dd></div>
      </template>
    </dl>
    <ul v-if="connection.fields.events?.length" class="events">
      <li v-for="(event, index) in connection.fields.events" :key="index">
        {{ event.label }}<span v-if="event.date"> · {{ event.date }}</span>
      </li>
    </ul>
    <button v-if="editable" type="button" class="edit-connection" @click="$emit('edit')">Edit connection</button>
    <button v-for="parent in sharedParents" :key="parent.id" type="button" class="view-shared-parent" @click="$emit('person', parent.id)">
      {{ sharedParents?.length === 1 ? 'View shared parent' : 'View ' + parent.name }}
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { evidenceLabels, visibilityLabels, type ConnectionRecord } from './api/connections'

const props = defineProps<{
  connection: ConnectionRecord
  fromName: string
  toName: string
  editable: boolean
  siblingLabel?: string | null
  sharedParents?: { id: string, name: string }[]
}>()
defineEmits<{ edit: [], person: [id: string] }>()

const facts = computed(() => {
  const fields = props.connection.fields
  return [
    { label: 'Family term', value: fields.term },
    { label: 'Language', value: fields.languageCode },
    { label: 'Evidence state', value: evidenceLabels[fields.evidence] },
    { label: 'Visibility', value: visibilityLabels[fields.visibility] },
    { label: 'Recorded basis', value: props.siblingLabel },
    { label: 'Family side', value: fields.side === 'neutral' ? null : fields.side },
    { label: 'Community or context', value: fields.context },
    { label: 'Jurisdiction', value: fields.jurisdiction },
    { label: 'Evidence reference', value: fields.source },
    { label: 'From', value: fields.startsOn },
    { label: 'Until', value: fields.endsOn },
    { label: 'Partnership type', value: fields.partnershipType },
    { label: 'Status', value: fields.status },
    { label: 'Recorded recognition', value: fields.recognition },
  ]
})
</script>

<style scoped>
.connection-details { min-width: 0; overflow-wrap: anywhere; color: var(--portal-ink, inherit); }
.connection-details h3 { margin: 6px 0; color: var(--portal-brand); font-size: 1.25rem; font-weight: 650; }
.detail-people { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; color: var(--portal-brand); }
.detail-people button { border: 0; background: none; color: inherit; text-decoration: underline; padding: 3px 0; }
.connection-details dl { display: grid; gap: 8px; margin-block: 14px; }
.connection-details dt { font-size: .75rem; color: var(--portal-muted); }
.connection-details dd { margin: 0; font-size: .875rem; }
.shared-parent-basis { display: grid; gap: 4px; padding: 12px 0; border-bottom: 1px solid var(--portal-border); }
.shared-parent-basis p { margin: 0 0 5px; padding: 6px 9px; border-radius: 8px; color: var(--portal-brand); background: var(--portal-hover); font-size: .8rem; font-weight: 650; }
.shared-parent-basis span { color: var(--portal-muted); font-size: .75rem; }
.view-shared-parent { width: 100%; margin-top: 8px; padding: 8px 10px; border: 1px solid var(--portal-border);
  border-radius: 9px; color: var(--portal-brand); font-weight: 600; }
.events { border-top: 1px solid var(--portal-border); padding-block: 8px; font-size: .875rem; }
.edit-connection { width: 100%; margin-top: 8px; padding: 9px 12px; border-radius: 9px; background: var(--portal-brand); color: white; font-weight: 600; }
</style>
