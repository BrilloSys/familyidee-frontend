
<template>
    <AppDialog v-model:open="open" :title="fullName || 'Family member details'" :busy="isSaving || isAddingMemory">
        <template #body>
            <div class="min-w-0">
                <div class="flex flex-wrap justify-between items-center gap-2 pb-3">
                    <UBadge :ui="{ base: 'bg-[#F5DCC9] rounded-full text-[#8A2E0F] px-2.5 py-1' }">
                        <span class="mr-2 text-xl">·</span>
                        {{ person?.relationLabel ?? 'Family member' }}
                    </UBadge>

                    <div class="flex justify-end items-end gap-x-3">
                        <UButton icon="i-lucide-share-2" size="xs" color="neutral" variant="outline" :ui="{ base: 'p-2' }" />

                        <UButton
                            v-if="person && canMakeChanges && !editing && !showEditActions"
                            icon="i-lucide-pencil"
                            aria-label="Edit person details"
                            size="xs"
                            color="neutral"
                            variant="outline"
                            :ui="{ base: 'p-2' }"
                            class="cursor-pointer"
                            @click="startEdit"
                        />
                    </div>
                </div>

                <USeparator />

                <KinshipLanguageSelect class="border-b border-[var(--portal-border)] bg-[var(--portal-hover)]/50 px-5 py-3 sm:[&>div]:max-w-64" />

                <div v-if="isPending" class="p-5 text-sm text-[var(--portal-muted)]">
                    Loading…
                </div>

                <div v-else-if="isError || !person" class="p-5 text-sm text-red-600">
                    We couldn't load this person. Please try again.
                </div>

                <div v-else-if="!editing" class="p-5">
                    <div class="flex justify-start items-center gap-x-5">
                        <UAvatar
                            :alt="fullName"
                            class="w-24 h-24"
                            :ui="{
                                root: 'bg-[#F5DCC9]',
                                fallback: 'text-[#8A2E0F] text-2xl font-semibold'
                            }"
                        />

                        <div>
                            <h3 class="text-2xl text-[var(--portal-brand)] font-bold">{{ fullName }}</h3>
                            <span class="text-[var(--portal-muted)] font-thin text-sm">{{ lifeLine }}</span>
                        </div>
                    </div>

                    <div v-if="showEditActions && canMakeChanges" role="group" aria-label="Person actions"
                        class="mt-4 flex flex-wrap gap-2 border-y border-[var(--portal-border)] py-3">
                        <UButton type="button" size="sm" color="neutral" variant="outline" @click="startEdit">
                            {{ canEdit ? 'Edit details' : 'Propose edits' }}
                        </UButton>
                        <UButton type="button" size="sm" color="neutral" variant="outline"
                            @click="canEdit && useConnectionEditor ? emit('linkRelative') : openRelationshipForm()">
                            {{ canEdit ? 'Link relative' : 'Propose relationship' }}
                        </UButton>
                        <UButton v-if="canEdit" type="button" size="sm" color="neutral" variant="outline" @click="emit('addRelative')">
                            Add relative
                        </UButton>
                        <UButton v-if="canAddMemory" type="button" size="sm" color="neutral" variant="outline" @click="openMemoryForm">
                            Add memory
                        </UButton>
                    </div>

                    <div v-if="resolvedKinship" class="bg-[var(--portal-hover)]/70 border border-[var(--portal-border)] mt-4 px-4 py-2.5 rounded space-y-0.5">
                        <div class="flex items-center justify-between gap-2">
                            <span class="text-xs font-bold text-[#8A2E0F]">{{ resolvedKinship.vernacularName }}</span>
                            <span class="text-[10px] uppercase text-[var(--portal-muted)]">
                                {{ resolvedKinship.languageName }} · {{ resolvedKinship.side }}
                            </span>
                        </div>
                        <p class="text-xs text-[var(--portal-ink)]">{{ resolvedKinship.englishGloss }}</p>
                        <p v-if="resolvedKinship.culturalMeaning" class="text-xs text-[var(--portal-muted)]">
                            {{ resolvedKinship.culturalMeaning }}
                        </p>
                    </div>

                    <div class="bg-[var(--portal-hover)] mt-5 mb-3 px-4 py-3 flex justify-between items-center gap-x-3">
                        <div class="flex items-center gap-x-4">
                            <Bird :size="28" class="text-[var(--portal-muted)] shrink-0" />
                            <div v-if="currentTotemDisplay">
                                <p class="font-bold text-[var(--portal-ink)]">{{ currentTotemDisplay.title }}</p>
                                <p class="text-sm -mt-0.5 font-thin text-[var(--portal-muted)]">{{ currentTotemDisplay.subtitle }}</p>
                            </div>
                            <div v-else>
                                <p class="font-bold text-[var(--portal-ink)]">Totem not set yet</p>
                                <p class="text-sm -mt-0.5 font-thin text-[var(--portal-muted)]">Add a totem in edit mode</p>
                            </div>
                        </div>

                        <UButton
                            v-if="!currentTotemDisplay && canMakeChanges"
                            size="xs"
                            variant="outline"
                            color="neutral"
                            class="rounded-full text-xs text-[#8A2E0F] border-[var(--portal-border-strong)] cursor-pointer shrink-0"
                            @click="startEdit"
                        >
                            + Add totem
                        </UButton>
                    </div>

                    <div class="bg-[var(--portal-hover)] mb-5 px-4 py-3 flex justify-between items-center gap-x-3">
                        <div class="flex items-start gap-x-4">
                            <MapPin :size="26" class="text-[var(--portal-muted)] shrink-0 mt-0.5" />
                            <div v-if="currentLocation || historicalLocation" class="space-y-1.5">
                                <div v-if="currentLocation" class="flex items-center gap-x-2">
                                    <span class="w-2 h-2 rounded-full bg-success shrink-0" />
                                    <p class="text-xs text-[var(--portal-ink)]">
                                        <span class="font-bold">Current:</span>
                                        {{ residenceLabel(currentLocation) }}
                                    </p>
                                </div>
                                <GooglePlaceDetails v-if="currentLocation?.googlePlaceId" :place-id="currentLocation.googlePlaceId" />
                                <div v-if="historicalLocation" class="flex items-center gap-x-2">
                                    <span class="w-2 h-2 rounded-full bg-[#C88A2E] shrink-0" />
                                    <p class="text-xs text-[var(--portal-ink)]">
                                        <span class="font-bold">Historical / Birth:</span>
                                        {{ residenceLabel(historicalLocation) }}
                                    </p>
                                </div>
                                <GooglePlaceDetails v-if="historicalLocation?.googlePlaceId" :place-id="historicalLocation.googlePlaceId" />
                            </div>
                            <div v-else>
                                <p class="font-bold text-[var(--portal-ink)]">Locations not set yet</p>
                                <p class="text-sm -mt-0.5 font-thin text-[var(--portal-muted)]">Add places in edit mode</p>
                            </div>
                        </div>

                        <UButton
                            v-if="!currentLocation && !historicalLocation && canMakeChanges"
                            size="xs"
                            variant="outline"
                            color="neutral"
                            class="rounded-full text-xs text-[#8A2E0F] border-[var(--portal-border-strong)] cursor-pointer shrink-0"
                            @click="startEdit"
                        >
                            + Add location
                        </UButton>
                    </div>

                    <PersonAssociations v-if="personId" :key="personId" :person-id="personId"
                        :tree-id="officeTreeId" :can-edit="!!canEdit" />

                    <!-- Family relationships -->
                    <div class="border border-[var(--portal-border)] rounded bg-[var(--portal-hover)]/50 p-4 mb-5 space-y-3">
                        <div class="flex items-center justify-between gap-3">
                            <div>
                                <p class="text-sm font-bold text-[var(--portal-ink)]">Family relationships</p>
                                <p class="text-[11px] text-[var(--portal-muted)]">Connected relatives and their relationships</p>
                            </div>

                            <UButton
                                v-if="canMakeChanges && !showRelationshipForm && !showEditActions"
                                size="xs"
                                variant="outline"
                                color="neutral"
                                class="rounded-full text-[#8A2E0F] border-[var(--portal-border-strong)] cursor-pointer shrink-0"
                                @click="openRelationshipForm"
                            >
                                + Link relative
                            </UButton>
                        </div>

                        <div v-if="loadingRelationships" class="text-xs text-[var(--portal-muted)]">
                            Loading family relationships...
                        </div>

                        <div v-else-if="personRelationships.length" class="space-y-3">
                            <div
                                v-for="relationship in personRelationships"
                                :key="relationship.id ?? `${relationship.relationshipType}-${relationship.partner.id}`"
                                class="border-t border-[var(--portal-border)] pt-3 flex items-start justify-between gap-2"
                            >
                                <div class="min-w-0">
                                    <p class="text-sm font-semibold text-[var(--portal-ink)]">
                                        {{ relationship.partner.firstName }}
                                        {{ relationship.partner.lastName }}
                                    </p>
                                    <p class="text-xs text-[#8A2E0F]">
                                        {{ relationship.relationshipLabel || relationship.relationshipType }}
                                        <span v-if="relationship.bond"> · {{ bondLabels[relationship.bond] }}</span>
                                    </p>
                                    <p
                                        v-if="relationship.lineageSide && relationship.lineageSide.toLowerCase() !== 'neutral'"
                                        class="text-[10px] text-[var(--portal-muted)] mt-0.5"
                                    >
                                        {{ relationship.lineageSide }} side
                                    </p>
                                    <p v-if="relationship.customTerm" class="text-xs text-[var(--portal-muted)] mt-0.5">
                                        {{ relationship.customTerm }}
                                    </p>
                                    <p v-if="relationship.anniversaryDate" class="text-xs text-[var(--portal-muted)] mt-1">
                                        Anniversary: {{ formatAnniversaryDate(relationship.anniversaryDate) }}
                                    </p>
                                </div>

                                <UBadge v-if="relationship.isDerived" color="success" variant="subtle" size="xs">
                                    Derived
                                </UBadge>
                                <UBadge v-else color="neutral" variant="subtle" size="xs">
                                    Linked
                                </UBadge>
                            </div>
                        </div>

                        <p v-else class="text-xs text-[#9B8B6A]">
                            No family relationships linked yet.
                        </p>

                        <p v-if="relationshipError" class="text-xs text-red-600">
                            {{ relationshipError }}
                        </p>

                        <form
                            v-if="showRelationshipForm"
                            ref="relationshipEditor"
                            tabindex="-1"
                            class="border-t border-[var(--portal-border)] pt-3 space-y-3"
                            @submit.prevent="saveRelationship"
                        >
                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">
                                    Relationship type (optional)
                                </label>
                                <USelect
                                    v-model="relationshipForm.relationshipType"
                                    :items="relationshipTypeItems"
                                    value-key="value"
                                    label-key="label"
                                    placeholder="Select relationship (optional)"
                                    aria-label="Relationship type"
                                    class="w-full"
                                />
                            </div>

                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Family side *</label>
                                <USelect
                                    v-model="relationshipForm.lineageSide"
                                    :items="lineageSideItems"
                                    value-key="value"
                                    label-key="label"
                                    class="w-full"
                                />
                                <p class="text-[10px] text-[#9B8B6A] mt-1">
                                    Choose whether this relative belongs to the maternal, paternal or neutral family line.
                                </p>
                            </div>

                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Select family member *</label>
                                <USelect
                                    v-model="relationshipForm.person2Id"
                                    :items="availableRelationshipItems"
                                    value-key="value"
                                    label-key="label"
                                    placeholder="Choose a person"
                                    aria-label="Select family member"
                                    class="w-full"
                                />
                            </div>

                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">
                                    Indigenous relationship name
                                </label>
                                <UInput
                                    v-model="relationshipForm.customTerm"
                                    placeholder="Enter a family term in your language"
                                    class="w-full"
                                />
                                <p class="text-[10px] text-[#9B8B6A] mt-1">
                                    Optional. You can enter a term that is not yet in the language list.
                                </p>
                            </div>

                            <div v-if="isAnniversaryRelationship">
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Anniversary date</label>
                                <UInput v-model="relationshipForm.anniversaryDate" type="date" class="w-full" />
                                <p class="text-[10px] text-[#9B8B6A] mt-1">
                                    Optional. This date can be used for upcoming anniversary reminders.
                                </p>
                            </div>

                            <div class="flex justify-end gap-2">
                                <UButton
                                    type="button"
                                    size="xs"
                                    variant="ghost"
                                    color="neutral"
                                    :disabled="savingRelationship"
                                    @click="closeRelationshipForm"
                                >
                                    Cancel
                                </UButton>
                                <UButton
                                    type="submit"
                                    size="xs"
                                    :loading="savingRelationship"
                                    :disabled="!relationshipForm.person2Id || savingRelationship"
                                    class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-full px-4"
                                >
                                    {{ canEdit ? 'Save relationship' : 'Submit relationship' }}
                                </UButton>
                            </div>
                        </form>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Generation</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ generationLabel }}</p>
                        </div>
                        <div>
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Status</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ person.isLiving ? 'Living' : 'Deceased' }}</p>
                        </div>
                        <div>
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Memories</p>
                            <p class="text-xs text-[var(--portal-ink)]">
                                {{ personMemories.length ? `${personMemories.length} tagged` : 'None yet' }}
                            </p>
                        </div>
                        <div>
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Added</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ addedLabel }}</p>
                        </div>
                        <div v-if="person.birthPlace">
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Birthplace</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ person.birthPlace }}</p>
                        </div>
                        <div v-if="person.race">
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Race</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ person.race }}</p>
                        </div>
                        <div v-if="typeof person.isRoyalLineage === 'boolean'">
                            <p class="text-[10.5px] text-[var(--portal-muted)] uppercase">Royal lineage</p>
                            <p class="text-xs text-[var(--portal-ink)]">{{ person.isRoyalLineage ? 'Yes' : 'No' }}</p>
                        </div>
                    </div>

                    <USeparator class="mt-5" />
                    <div class="flex justify-between items-center my-2">
                        <p class="text-sm font-bold text-[var(--portal-ink)]">About</p>
                    </div>
                    <USeparator class="mb-5" />

                    <p v-if="person.biography" class="text-sm text-[var(--portal-muted)] whitespace-pre-line">
                        {{ person.biography }}
                    </p>
                    <p v-else class="text-sm text-[#9B8B6A]">
                        No biography yet. Use the pencil to add one.
                    </p>

                    <USeparator class="mt-5" />

                    <div class="flex justify-between items-center my-2">
                        <p class="text-sm font-bold text-[var(--portal-ink)]">Memories</p>
                        <div class="flex items-center gap-x-1.5">
                            <UButton
                                v-if="canAddMemory && !showEditActions"
                                type="button"
                                variant="ghost"
                                class="text-xs text-[#8A2E0F] hover:bg-[var(--portal-hover)] rounded-full px-2.5 py-1 cursor-pointer"
                                @click="showAddMemory = !showAddMemory"
                            >
                                {{ showAddMemory ? 'Close' : '+ Add memory' }}
                            </UButton>
                            <UButton
                                :to="person ? `/memories?personId=${person.id}` : '/memories'"
                                class="bg-transparent p-2 text-sm rounded-3xl px-2 hover:bg-white text-[var(--portal-accent)] flex justify-end items-center gap-x-2 cursor-pointer"
                            >
                                View All
                                <MoveRightIcon />
                            </UButton>
                        </div>
                    </div>

                    <USeparator class="mb-5" />

                    <form
                        v-if="showAddMemory"
                        ref="memoryEditor"
                        tabindex="-1"
                        class="mb-4 p-3.5 rounded border border-[var(--portal-border)] bg-[var(--portal-hover)]/60 space-y-2.5"
                        @submit.prevent="submitMemory"
                    >
                        <div>
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Title *</label>
                            <UInput v-model="memoryForm.title" aria-label="Memory title" placeholder="e.g. Naming ceremony in Soweto" required class="w-full" />
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Year</label>
                                <UInput v-model="memoryForm.year" type="number" placeholder="1985" class="w-full" />
                            </div>
                            <div>
                                <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Place</label>
                                <UInput v-model="memoryForm.location" placeholder="Soweto" class="w-full" />
                            </div>
                        </div>
                        <div>
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Story</label>
                            <UTextarea v-model="memoryForm.story" :rows="3" placeholder="Write down the memory or detail..." class="w-full" />
                        </div>
                        <p v-if="memoryError" class="text-xs text-red-600">{{ memoryError }}</p>
                        <div class="flex justify-end gap-2">
                            <UButton type="button" size="xs" variant="ghost" class="text-[var(--portal-muted)] cursor-pointer" @click="showAddMemory = false">
                                Cancel
                            </UButton>
                            <UButton type="submit" size="xs" :loading="isAddingMemory" class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-full px-4 cursor-pointer">
                                Save memory
                            </UButton>
                        </div>
                    </form>

                    <div v-if="personMemories.length" class="space-y-3">
                        <div v-for="item in personMemories" :key="item.id" class="flex justify-start items-start gap-x-4">
                            <div class="border rounded border-[var(--portal-border)] flex justify-center items-center w-20 h-10 shrink-0 text-xs text-[var(--portal-muted)] bg-[var(--portal-hover)]">
                                {{ item.year ?? '—' }}
                            </div>
                            <div class="min-w-0 flex-1">
                                <p class="text-[var(--portal-ink)] text-sm font-medium">{{ item.title }}</p>
                                <p v-if="item.location" class="text-[11px] text-[#8A2E0F]">{{ item.location }}</p>
                                <p v-if="item.story" class="text-xs text-[var(--portal-muted)] mt-0.5 whitespace-pre-line">{{ item.story }}</p>
                            </div>
                        </div>
                    </div>
                    <p v-else class="text-sm text-[#9B8B6A]">No memories tagged yet.</p>
                </div>

                <!-- Edit mode -->
                <form v-else class="p-5 space-y-4" @submit.prevent="save">
                    <div class="flex justify-start items-center gap-x-5">
                        <UAvatar
                            :alt="fullName"
                            class="w-24 h-24"
                            :ui="{
                                root: 'bg-[#F5DCC9]',
                                fallback: 'text-[#8A2E0F] text-2xl font-semibold'
                            }"
                        />
                        <div>
                            <h3 class="text-2xl text-[var(--portal-brand)] font-bold">Edit details</h3>
                            <span class="text-[var(--portal-muted)] font-thin text-sm">{{ fullName }}</span>
                        </div>
                    </div>

                    <USeparator />

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">First name</label>
                            <UInput v-model="form.firstName" aria-label="First name" class="w-full" />
                        </div>
                        <div>
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Last name</label>
                            <UInput v-model="form.lastName" aria-label="Last name" class="w-full" />
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Gender</label>
                            <USelect v-model="form.gender" :items="profileGenders" placeholder="Select" class="w-full" />
                        </div>
                    </div>
                    <BirthDateFields v-model:date="form.birthDate" v-model:year="form.birthYear"
                        v-model:display="form.birthDateDisplay" />

                    <div class="border border-[var(--portal-border)] rounded bg-[var(--portal-hover)]/60 p-3 space-y-2.5">
                        <div class="flex items-center justify-between">
                            <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase">Totem</label>
                            <button
                                v-if="canMakeChanges"
                                type="button"
                                class="text-[11px] font-semibold text-[var(--portal-accent)] hover:underline cursor-pointer"
                                @click="showNewTotemInput = !showNewTotemInput"
                            >
                                {{ showNewTotemInput ? 'Pick from list' : (canEdit ? '+ New totem' : '+ Request new totem') }}
                            </button>
                        </div>

                        <div v-if="!showNewTotemInput">
                            <USelect
                                v-model="form.totemKey"
                                :items="totemSelectItems"
                                value-key="value"
                                label-key="label"
                                placeholder="Select a totem (optional)"
                                class="w-full"
                            />
                        </div>

                        <div v-else-if="canMakeChanges" class="space-y-2">
                            <UInput
                                v-model="customTotemForm.vernac"
                                placeholder="Clan / Vernacular name (required)"
                                class="w-full"
                            />
                            <div class="grid grid-cols-2 gap-2">
                                <UInput v-model="customTotemForm.englishName" placeholder="English name (optional)" class="w-full" />
                                <UInput v-model="customTotemForm.meaning" placeholder="Meaning (optional)" class="w-full" />
                            </div>

                            <p v-if="!canEdit" class="text-xs text-[var(--portal-muted)]">
                                Your totem request will be sent to the tree owner for approval. The totem directory will only be updated after approval.
                            </p>

                            <p v-if="saveError" class="text-xs text-red-600">{{ saveError }}</p>

                            <div class="flex justify-end">
                                <UButton
                                    type="button"
                                    size="xs"
                                    :loading="isCreatingTotem || isRequestingTotem"
                                    :disabled="!customTotemForm.vernac.trim() || isCreatingTotem || isRequestingTotem"
                                    class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-full px-3 cursor-pointer"
                                    @click="canEdit ? createCustomTotem() : requestTotem()"
                                >
                                    {{ canEdit ? 'Save totem' : 'Submit totem request' }}
                                </UButton>
                            </div>
                        </div>
                    </div>

                    <div class="border border-[var(--portal-border)] rounded bg-[var(--portal-hover)]/60 p-3 space-y-3">
                        <ResidenceField v-model="form.currentResidence" label="Living place" />
                        <ResidenceField v-model="form.historicalResidence" label="Birthplace or historical residence" />
                    </div>

                    <div class="grid gap-3 sm:grid-cols-2">
                        <UFormField label="Race (optional)">
                            <UInput v-model="form.race" :maxlength="60" class="w-full" />
                        </UFormField>
                        <UFormField label="Royal lineage (optional)">
                            <USelect v-model="form.royalStatus" :items="royalStatuses" class="w-full" />
                        </UFormField>
                    </div>

                    <UCheckbox v-model="form.isLiving" label="This person is living" />

                    <div v-if="!form.isLiving">
                        <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">Date of death</label>
                        <UInput v-model="form.deathDate" type="date" class="w-full" />
                    </div>

                    <div>
                        <label class="block text-[10.5px] text-[var(--portal-muted)] uppercase mb-1">About</label>
                        <UTextarea v-model="form.biography" :rows="5" placeholder="Add a short biography or a note about this person" class="w-full" />
                    </div>

                    <p v-if="saveError" class="text-xs text-red-600">{{ saveError }}</p>

                    <p v-if="canSubmitChanges && !canEdit" class="text-xs text-[#8A2E0F] bg-[var(--portal-hover)] rounded p-3">
                        Your changes will be submitted to the family tree owner for approval. They will not change the official family record until approved.
                    </p>

                    <div class="flex justify-end gap-2 pt-2">
                        <UButton type="button" variant="ghost" class="text-[var(--portal-muted)] cursor-pointer" :disabled="isSaving" @click="editing = false">
                            Cancel
                        </UButton>
                        <UButton type="submit" :loading="isSaving" class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-3xl px-5 cursor-pointer">
                            {{ canEdit ? 'Save changes' : 'Submit for approval' }}
                        </UButton>
                    </div>
                </form>
            </div>
        </template>
    </AppDialog>
</template>

<script setup lang="ts">
import PersonAssociations from '~/features/dashboard/tree/PersonAssociations.vue'
import { useLookupOptions } from '~/composables/usePortalLookups'
import { birthDatePayload, emptyBirthDate, formatBirthDate } from '~/utils/birthDate'
import { computed, nextTick, onMounted, ref, toRef, watch } from 'vue'
import { useQueryClient } from '@tanstack/vue-query'
import { Bird, MapPin, MoveRightIcon } from 'lucide-vue-next'
import { treeApiFactory } from '~/features/dashboard/tree/api'
import { completeResidence, residenceLabel, type ResidenceValue } from '~/utils/residenceSearch'
import { useToast } from '#imports'
import {
    useIndigenousLanguage,
    type LineageSideKey
} from '~/composables/useIndigenousLanguage'
import type { TreeLocation } from '~/features/dashboard/tree/api/types'

const { selectedLanguageCode, findTerm } = useIndigenousLanguage()

function inferRelationKeyAndSide(p: any): { relationKey: string | null; side: LineageSideKey } {
    const raw = `${p?.relationKey ?? ''} ${p?.relationLabel ?? ''}`.toLowerCase()
    let side: LineageSideKey = 'Neutral'

    if (
        p?.lineageSide === 1 ||
        p?.lineageSide === 'Paternal' ||
        raw.includes('paternal') ||
        raw.includes("father's")
    ) {
        side = 'Paternal'
    } else if (
        p?.lineageSide === 2 ||
        p?.lineageSide === 'Maternal' ||
        raw.includes('maternal') ||
        raw.includes("mother's")
    ) {
        side = 'Maternal'
    }

    if (p?.relationKey) return { relationKey: p.relationKey, side }

    if (raw.includes('uncle')) return { relationKey: 'Uncle', side }
    if (raw.includes('aunt')) return { relationKey: 'Aunt', side }
    if (raw.includes('grandparent') || raw.includes('grandfather') || raw.includes('grandmother')) {
        return { relationKey: 'Grandparent', side }
    }
    if (raw.includes('father') || raw.includes('dad')) return { relationKey: 'Father', side }
    if (raw.includes('mother') || raw.includes('mom')) return { relationKey: 'Mother', side }
    if (raw.includes('sibling') || raw.includes('brother') || raw.includes('sister')) {
        return { relationKey: 'Sibling', side }
    }
    if (raw.includes('child') || raw.includes('son') || raw.includes('daughter')) {
        return { relationKey: 'Child', side }
    }

    return { relationKey: p?.relationKey ?? null, side }
}

const resolvedKinship = computed(() => {
    if (!person.value) return null
    const { relationKey, side } = inferRelationKeyAndSide(person.value)
    if (!relationKey) return null
    return findTerm(relationKey, side)
})

type Gender = 'Male' | 'Female' | 'Other'

interface TotemOption {
    id?: string
    englishName?: string | null
    vernac: string
    meaning?: string | null
    isCustom?: boolean
}

interface PersonMemoryItem {
    id: string
    title: string
    story?: string | null
    location?: string | null
    year?: number | null
    createdAt?: string
}

interface TreePersonOption {
    id: string
    firstName: string
    lastName: string
    gender?: string | null
}

const bondLabels = {
    blood: 'By blood', adopted: 'Adopted', 'maternal-name': 'Carries maternal surname', undisclosed: 'Prefer not to say',
} as const

interface PersonRelationshipItem {
    bond?: keyof typeof bondLabels | null
    id?: string | null
    relationshipType: string
    relationshipLabel: string
    anniversaryDate?: string | null
    isDerived: boolean
    lineageSide: string
    customTerm?: string | null
    partner: {
        id: string
        firstName: string
        lastName: string
        gender?: string | null
        relationLabel?: string | null
    }
}

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ addRelative: [], linkRelative: [] }>()

const props = withDefaults(
    defineProps<{
        personId: string | null
        treeId: string | null
        officeTreeId?: string
        canEdit?: boolean
        canSubmitChanges?: boolean
        showEditActions?: boolean
        useConnectionEditor?: boolean
        canAddMemory?: boolean
    }>(),
    {
        canEdit: false,
        canSubmitChanges: false,
        showEditActions: false,
        canAddMemory: true,
    }
)

const canMakeChanges = computed(() =>
    props.canEdit || props.canSubmitChanges
)

const toast = useToast()
const queryClient = useQueryClient()
const officeTreeId = toRef(props, 'officeTreeId')

const { data: person, isPending, isError } =
    treeApiFactory.queries.usePerson(toRef(props, 'personId'), officeTreeId)

const { mutateAsync: updatePerson, isPending: isSaving } =
    treeApiFactory.mutations.useUpdatePerson(officeTreeId)

const { mutateAsync: createRelationship } = treeApiFactory.mutations.useCreateRelationship(officeTreeId)

const editing = ref(false)
const saveError = ref('')
const showNewTotemInput = ref(false)
const isCreatingTotem = ref(false)
const isRequestingTotem = ref(false)

const showAddMemory = ref(false)
const memoryEditor = ref<HTMLFormElement | null>(null)
const isAddingMemory = ref(false)
const memoryError = ref('')
const localMemories = ref<PersonMemoryItem[]>([])
const fetchedMemories = ref<PersonMemoryItem[]>([])
const loadingMemories = ref(false)

const memoryForm = ref({
    title: '',
    year: '',
    location: '',
    story: '',
})

const fallbackTotems: TotemOption[] = [
    { englishName: 'Elephant', vernac: 'ndlovu', meaning: 'Memory, dignity.' },
    { englishName: 'Crocodile', vernac: 'ngwenya', meaning: 'Patience, endurance.' },
    { englishName: 'Lion', vernac: 'iBhubesi', meaning: 'Courage, leadership.' },
    { englishName: 'Eagle', vernac: 'uKhozi', meaning: 'Vision, clarity.' },
    { englishName: 'Leopard', vernac: 'iNgwe', meaning: 'Grace, resilience.' },
    { englishName: 'Buffalo', vernac: 'iNyathi', meaning: 'Strength, unity.' },
    { englishName: 'Rhino', vernac: 'uBhejane', meaning: 'Steadfastness, protection.' },
    { englishName: 'Antelope', vernac: 'iMpala', meaning: 'Agility, vigilance.' },
    { englishName: 'Tortoise', vernac: 'uFudu', meaning: 'Wisdom, longevity.' },
    { englishName: 'Hippo', vernac: 'iMvubu', meaning: 'Groundedness, family bond.' },
    { englishName: 'Zebra', vernac: 'iDube', meaning: 'Identity, harmony.' },
    { englishName: 'Crane', vernac: 'iNdwe', meaning: 'Honour, peace.' },
]

const totems = ref<TotemOption[]>([...fallbackTotems])

const customTotemForm = ref({
    vernac: '',
    englishName: '',
    meaning: '',
})

const emptyForm = () => ({
    firstName: '',
    lastName: '',
    gender: undefined as Gender | undefined,
    ...emptyBirthDate(),
    deathDate: '',
    isLiving: true,
    biography: '',
    totemKey: undefined as string | undefined,
    currentResidence: null as ResidenceValue | null,
    historicalResidence: null as ResidenceValue | null,
    race: '',
    royalStatus: 'Unspecified',
})

const form = ref(emptyForm())
let originalBirth = emptyBirthDate()
const royalStatuses = useLookupOptions<string>('royal-lineage', ['Unspecified', 'Yes', 'No'])
const genderChoices = useLookupOptions('genders', ['Male', 'Female', 'Other'])

const profileGenders = computed(() => genderChoices.value
    .filter((option: { label: string; value: string }) =>
        ['Male', 'Female', 'Other'].includes(option.value)
    )
    .map((option: { label: string; value: string }) => ({
        label: option.label,
        value: option.value as Gender,
    })))


// Family relationships

const personRelationships = ref<PersonRelationshipItem[]>([])
const treePeople = ref<TreePersonOption[]>([])
const loadingRelationships = ref(false)
const savingRelationship = ref(false)
const showRelationshipForm = ref(false)
const relationshipEditor = ref<HTMLFormElement | null>(null)
const relationshipError = ref('')

type RelationshipType = 'Parent' | 'Child' | 'Spouse' | 'Sibling' | ''

const relationshipForm = ref({
    person2Id: '',
    relationshipType: '' as RelationshipType,
    lineageSide: 'Neutral' as LineageSideKey,
    customTerm: '',
    anniversaryDate: '',
})

const linkTypes = ['Parent', 'Child', 'Spouse', 'Sibling']
const relationshipOptions = useLookupOptions('relationships', linkTypes)
const relationshipTypeItems = computed(() =>
  relationshipOptions.value.filter(
    (option: { label: string; value: string }) =>
      linkTypes.includes(option.value)
  )
)
const lineageSideItems = useLookupOptions('lineage-sides', [
    { label: 'Maternal side', value: 'Maternal' },
    { label: 'Paternal side', value: 'Paternal' },
    { label: 'Neutral / Both sides', value: 'Neutral' },
])

const isAnniversaryRelationship = computed(() =>
    relationshipForm.value.relationshipType === 'Spouse'
)

const availableRelationshipItems = computed(() => {
    const linkedIds = new Set(
        personRelationships.value.map(relationship => relationship.partner.id)
    )

    return treePeople.value
        .filter(personOption =>
            personOption.id !== props.personId &&
            !linkedIds.has(personOption.id)
        )
        .map(personOption => ({
            label: `${personOption.firstName} ${personOption.lastName}`,
            value: personOption.id,
        }))
})

function formatAnniversaryDate(value: string): string {
    const date = value.slice(0, 10)
    const [year, month, day] = date.split('-').map(Number)

    if (!year || !month || !day) return date

    return new Date(year, month - 1, day).toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

async function loadRelationships(targetPersonId: string | null): Promise<void> {
    if (!targetPersonId) {
        personRelationships.value = []
        treePeople.value = []
        return
    }

    loadingRelationships.value = true
    relationshipError.value = ''

    try {
        const [relationships, people] = await Promise.all([
            $fetch<PersonRelationshipItem[]>(
                `/api/tree/people/${targetPersonId}/relationships`,
                { credentials: 'include', query: { treeId: props.officeTreeId } }
            ),
            $fetch<TreePersonOption[]>(
                '/api/tree/people',
                { credentials: 'include', query: { treeId: props.officeTreeId } }
            ),
        ])

        personRelationships.value = Array.isArray(relationships) ? relationships : []
        treePeople.value = Array.isArray(people) ? people : []
    } catch (err: any) {
        personRelationships.value = []
        treePeople.value = []
        relationshipError.value = err?.data?.message ?? 'Could not load relationships.'
    } finally {
        loadingRelationships.value = false
    }
}

function openRelationshipForm(): void {
    relationshipForm.value = {
        person2Id: '',
        relationshipType: '',
        lineageSide: 'Neutral',
        customTerm: '',
        anniversaryDate: '',
    }

    relationshipError.value = ''
    showRelationshipForm.value = true
    nextTick(() => relationshipEditor.value?.focus())
}

function closeRelationshipForm(): void {
    showRelationshipForm.value = false
    relationshipForm.value = {
        person2Id: '',
        relationshipType: '',
        lineageSide: 'Neutral',
        customTerm: '',
        anniversaryDate: '',
    }
    relationshipError.value = ''
}

async function submitChangeRequest(
    operation: string,
    proposedChanges: Record<string, unknown>,
    targetId: string | null = null
): Promise<void> {
    if (!props.treeId) {
        throw new Error('Could not identify the family tree. Please refresh and try again.')
    }

    await $fetch('/api/changerequests', {
        method: 'POST',
        credentials: 'include',
        body: {
            targetType: 0,
            targetId,
            treeId: props.treeId,
            proposedChanges: {
                operation,
                ...proposedChanges,
            },
        },
    })
}

async function saveRelationship(): Promise<void> {
    if (!props.personId) {
        relationshipError.value = 'Could not identify the current family member.'
        return
    }

    if (!relationshipForm.value.person2Id) {
        relationshipError.value = 'Please select a family member.'
        return
    }

    if (!canMakeChanges.value) return

    savingRelationship.value = true
    relationshipError.value = ''

    const selectedPersonId = relationshipForm.value.person2Id
    const relationshipType = relationshipForm.value.relationshipType || null

    const person1Id = relationshipType === 'Parent'
        ? selectedPersonId
        : props.personId

    const person2Id = relationshipType === 'Parent'
        ? props.personId
        : selectedPersonId

    const relationship = {
        person1Id,
        person2Id,
        relationshipType: relationshipType === 'Child' ? 'Parent' : relationshipType,
        lineageSide: relationshipForm.value.lineageSide,
        languageCode: selectedLanguageCode.value,
        customTerm: relationshipForm.value.customTerm.trim() || null,
        anniversaryDate: relationshipType === 'Spouse'
            ? relationshipForm.value.anniversaryDate || null
            : null,
    }

    try {
        if (props.canEdit) {
            await createRelationship(relationship)

            await loadRelationships(props.personId)
            toast.add({
                title: 'Relationship linked',
                description: 'The family relationship has been added successfully.',
                color: 'success',
            })
        } else {
            await submitChangeRequest(
                'CreateRelationship',
                { relationship }
            )

            toast.add({
                title: 'Relationship submitted',
                description: 'Your relationship proposal has been submitted and is pending the tree owner’s approval.',
                color: 'success',
            })
        }

        closeRelationshipForm()
    } catch (err: any) {
        relationshipError.value =
            err?.data?.message ??
            err?.message ??
            'Could not save this relationship.'
    } finally {
        savingRelationship.value = false
    }
}

// Locations

const currentLocation = computed(() => findResidence('current'))
const historicalLocation = computed(() => findResidence('historical'))
function findResidence(kind: 'current' | 'historical'): ResidenceValue | null {
    const numericType = kind === 'current' ? 1 : 2
    const location = person.value?.locations?.find((item: TreeLocation) =>
        Number(item.type) === numericType || String(item.type).toLowerCase() === kind)

    if (!location || !(location.city || location.country || location.address || location.googlePlaceId)) return null
    const hasCoordinates = !!(location.latitude || location.longitude)
    return {
        type: numericType,
        city: location.city ?? '',
        country: location.country ?? '',
        region: location.region,
        countryCode: location.countryCode ?? undefined,
        placeId: location.placeId ?? undefined,
        googlePlaceId: location.coarse ? null : location.googlePlaceId,
        address: location.coarse ? null : location.address,
        latitude: hasCoordinates ? location.latitude : undefined,
        longitude: hasCoordinates ? location.longitude : undefined,
    }
}

// Totems

const totemSelectItems = computed(() =>
    totems.value.map(totem => ({
        label: totem.englishName?.trim()
            ? `${totem.englishName} · ${totem.vernac}`
            : totem.vernac,
        value: totem.vernac,
    }))
)

const currentTotemDisplay = computed(() => {
    const p = person.value as any
    const rawKey = (p?.totemKey ?? p?.totem ?? '').trim()

    if (!rawKey) return null

    const matched = totems.value.find(totem =>
        totem.vernac.toLowerCase() === rawKey.toLowerCase() ||
        totem.englishName?.toLowerCase() === rawKey.toLowerCase()
    )

    if (matched) {
        return {
            title: matched.englishName?.trim()
                ? `${matched.englishName} · ${matched.vernac}`
                : matched.vernac,
            subtitle: matched.meaning?.trim() || 'Family totem',
        }
    }

    return { title: rawKey, subtitle: 'Family totem' }
})

async function loadTotems(): Promise<void> {
    try {
        const response = await $fetch<TotemOption[]>('/api/totems', {
            credentials: 'include',
            query: { treeId: props.officeTreeId },
        })

        if (Array.isArray(response)) {
            totems.value = response
        }
    } catch {
        // Keep the fallback list if the endpoint is unavailable.
    }
}

function resetCustomTotemForm(): void {
    customTotemForm.value = {
        vernac: '',
        englishName: '',
        meaning: '',
    }
}

async function createCustomTotem(): Promise<void> {
    if (!props.canEdit || isCreatingTotem.value) return

    const vernac = customTotemForm.value.vernac.trim()

    if (!vernac) {
        saveError.value = 'Enter the clan or vernacular name for the totem.'
        return
    }

    if (!props.officeTreeId) {
        saveError.value = 'Could not identify the family tree. Please refresh and try again.'
        return
    }

    isCreatingTotem.value = true
    saveError.value = ''

    try {
        const created = await $fetch<TotemOption>('/api/totems', {
            method: 'POST',
            credentials: 'include',
            query: { treeId: props.officeTreeId },
            body: {
                vernacularName: vernac,
                englishName: customTotemForm.value.englishName.trim() || null,
                meaning: customTotemForm.value.meaning.trim() || null,
            },
        })

        if (!created?.vernac) {
            throw new Error('The server did not return the saved totem.')
        }

        const existingIndex = totems.value.findIndex(totem =>
            totem.vernac.toLowerCase() === created.vernac.toLowerCase()
        )

        if (existingIndex >= 0) {
            totems.value.splice(existingIndex, 1, created)
        } else {
            totems.value.push(created)
        }

        form.value.totemKey = created.vernac
        resetCustomTotemForm()
        showNewTotemInput.value = false

        toast.add({
            title: 'Totem added',
            description: 'The totem has been added to the family tree.',
            color: 'success',
        })
    } catch (err: any) {
        saveError.value = errorMessage(err)
    } finally {
        isCreatingTotem.value = false
    }
}

async function requestTotem(): Promise<void> {
    if (!props.canSubmitChanges || props.canEdit || isRequestingTotem.value) return

    const vernac = customTotemForm.value.vernac.trim()

    if (!vernac) {
        saveError.value = 'Enter the clan or vernacular name for the totem.'
        return
    }

    if (!props.treeId) {
        saveError.value = 'Could not identify the family tree. Please refresh and try again.'
        return
    }

    isRequestingTotem.value = true
    saveError.value = ''

    try {
        await $fetch('/api/changerequests', {
            method: 'POST',
            credentials: 'include',
            body: {
                targetType: 3,
                targetId: null,
                treeId: props.treeId,
                proposedChanges: {
                    operation: 'RequestTotem',
                    totem: {
                        vernacularName: vernac,
                        englishName: customTotemForm.value.englishName.trim() || null,
                        meaning: customTotemForm.value.meaning.trim() || null,
                    },
                },
            },
        })

        resetCustomTotemForm()
        showNewTotemInput.value = false

        toast.add({
            title: 'Totem request submitted',
            description: 'Your totem request has been submitted and is pending the family tree owner’s approval.',
            color: 'success',
        })
    } catch (err: any) {
        saveError.value = errorMessage(err)
    } finally {
        isRequestingTotem.value = false
    }
}

// Memories

function openMemoryForm() {
    if (!props.canAddMemory) return
    showAddMemory.value = true
    nextTick(() => memoryEditor.value?.focus())
}

async function submitMemory(): Promise<void> {
    if (!props.canAddMemory || !person.value || !memoryForm.value.title.trim() || isAddingMemory.value) return

    isAddingMemory.value = true
    memoryError.value = ''

    try {
        const body = new FormData()
        body.set('title', memoryForm.value.title.trim())
        body.set('personId', person.value.id)
        if (props.treeId) body.set('treeId', props.treeId)
        if (memoryForm.value.story.trim()) body.set('story', memoryForm.value.story.trim())
        if (memoryForm.value.location.trim()) body.set('location', memoryForm.value.location.trim())
        if (memoryForm.value.year) body.set('year', String(memoryForm.value.year))

        const created = await $fetch<PersonMemoryItem>('/api/memories', {
            method: 'POST',
            credentials: 'include',
            body,
        })

        localMemories.value.unshift(created)
        void queryClient.invalidateQueries({ queryKey: ['memories'] })
        void queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
        void queryClient.invalidateQueries({ queryKey: ['activity'] })
        memoryForm.value = { title: '', year: '', location: '', story: '' }
        showAddMemory.value = false

        toast.add({ title: 'Memory added', color: 'success' })
    } catch (err: any) {
        memoryError.value = err?.data?.message ?? err?.message ?? 'Could not save memory.'
    } finally {
        isAddingMemory.value = false
    }
}

async function loadPersonMemories(targetPersonId: string | null): Promise<void> {
    if (!targetPersonId) {
        fetchedMemories.value = []
        return
    }

    loadingMemories.value = true

    try {
        fetchedMemories.value = await $fetch<PersonMemoryItem[]>('/api/memories', {
            credentials: 'include',
            query: { personId: targetPersonId, treeId: props.treeId ?? undefined },
        })
    } catch {
        fetchedMemories.value = []
    } finally {
        loadingMemories.value = false
    }
}

// Edit person

function startEdit(): void {
    if (!canMakeChanges.value) return

    const p = person.value
    if (!p) return

    originalBirth = {
        birthDate: (p.recordedBirthDate ?? p.birthDate)?.slice(0, 10) ?? '',
        birthYear: p.birthYear?.toString() ?? '',
        birthDateDisplay: p.birthDateDisplay ?? 'full',
    }

    form.value = {
        ...originalBirth,
        firstName: p.firstName,
        lastName: p.lastName,
        gender: (p.gender ?? undefined) as Gender | undefined,
        deathDate: p.deathDate ? String(p.deathDate).slice(0, 10) : '',
        isLiving: p.isLiving,
        biography: p.biography ?? '',
        totemKey: p.totemKey ?? undefined,
        currentResidence: currentLocation.value,
        historicalResidence: historicalLocation.value,
        race: person.value?.race ?? '',
        royalStatus: person.value?.isRoyalLineage == null ? 'Unspecified' : person.value.isRoyalLineage ? 'Yes' : 'No',
    }

    showNewTotemInput.value = false
    resetCustomTotemForm()
    saveError.value = ''
    editing.value = true
}

function errorMessage(err: any): string {
    const errors = err?.data?.errors ?? err?.json?.errors

    if (errors) {
        return [...new Set(Object.values(errors).flat() as string[])].join(' ')
    }

    return err?.data?.message ??
        err?.json?.message ??
        err?.message ??
        'Could not save your changes. Please try again.'
}

async function save(): Promise<void> {
    if (!person.value || !canMakeChanges.value) return

    saveError.value = ''

    if (!form.value.firstName.trim() && !form.value.lastName.trim()) {
        saveError.value = 'Enter a first name or surname.'
        return
    }

    const currentChanged = JSON.stringify(form.value.currentResidence) !== JSON.stringify(currentLocation.value)
    const historicalChanged = JSON.stringify(form.value.historicalResidence) !== JSON.stringify(historicalLocation.value)

    if ((currentChanged && !completeResidence(form.value.currentResidence)) ||
        (historicalChanged && !completeResidence(form.value.historicalResidence))) {
        saveError.value = 'Choose a location or enter its city or town.'
        return
    }

    const birth = birthDatePayload(form.value)
    const birthChanged = form.value.birthDate !== originalBirth.birthDate
        || form.value.birthYear !== originalBirth.birthYear
        || (Boolean(form.value.birthDate) && form.value.birthDateDisplay !== originalBirth.birthDateDisplay)

    const personChanges = {
        firstName: form.value.firstName.trim(),
        lastName: form.value.lastName.trim(),
        gender: form.value.gender ?? null,
        deathDate: form.value.isLiving ? null : form.value.deathDate || null,
        isLiving: form.value.isLiving,
        biography: form.value.biography.trim() || null,
        totemKey: form.value.totemKey
            ? form.value.totemKey.trim()
            : null,
        currentResidence: currentChanged ? form.value.currentResidence : undefined,
        historicalResidence: historicalChanged ? form.value.historicalResidence : undefined,
        race: form.value.race.trim() || null,
        isRoyalLineage: form.value.royalStatus === 'Unspecified' ? null : form.value.royalStatus === 'Yes',
    }

    try {
        // Tree owners update official records directly.
        if (props.canEdit) {
            await updatePerson({
                id: person.value.id,
                ...personChanges,
                ...birth,
            })

            toast.add({
                title: 'Changes saved',
                description: 'The family member’s details have been updated.',
                color: 'success',
            })
        } else if (props.canSubmitChanges) {
            // Every active non-owner member submits proposed changes for approval.
            await submitChangeRequest(
                'UpdatePerson',
                {
                    person: {
                        ...personChanges,
                        dateOfDeath: personChanges.deathDate,
                        ...(birthChanged ? {
                            dateOfBirth: birth.birthDate,
                            birthYear: birth.birthYear,
                            birthDateDisplay: birth.birthDateDisplay,
                        } : {}),
                    },
                },
                person.value.id
            )

            toast.add({
                title: 'Changes submitted',
                description: 'Your changes have been submitted and are pending the admin’s approval. The official family record will only change after approval.',
                color: 'success',
            })
        } else {
            throw new Error('You do not have permission to submit changes to this family member.')
        }

        editing.value = false
    } catch (err: any) {
        saveError.value = errorMessage(err)
    }
}

// Watchers and display values

watch(
    [() => props.personId, open],
    ([id, isOpen], [previousId]) => {
        if (id !== previousId) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            localMemories.value = []
            fetchedMemories.value = []
            personRelationships.value = []
            treePeople.value = []
            showRelationshipForm.value = false
            relationshipError.value = ''
            showNewTotemInput.value = false
            saveError.value = ''
            resetCustomTotemForm()
        }

        if (!isOpen) {
            editing.value = false
            showAddMemory.value = false
            memoryError.value = ''
            closeRelationshipForm()
            return
        }

        if (id) {
            loadPersonMemories(id)
            loadRelationships(id)
        }
    },
    { immediate: true }
)

const fullName = computed(() =>
    person.value
        ? [person.value.firstName, person.value.additionalName, person.value.lastName].filter(Boolean).join(' ')
        : ''
)

const yearOf = (date: string | null | undefined) =>
    date ? date.slice(0, 4) : null

const lifeLine = computed(() => {
    const birthDate = formatBirthDate(person.value)
    const deathYear = yearOf(person.value?.deathDate)

    if (birthDate && deathYear) return `b. ${birthDate} · d. ${deathYear}`
    if (birthDate) return `b. ${birthDate}`
    if (deathYear) return `d. ${deathYear}`

    return 'Dates not added'
})

const generationLabel = computed(() => {
    const generation = person.value?.generation ?? 0
    if (generation === 0) return 'Your generation'

    const number = Math.abs(generation)

    return `${number} ${number === 1 ? 'generation' : 'generations'} ${generation > 0 ? 'above' : 'below'} you`
})

const addedLabel = computed(() => {
    const createdAt = person.value?.createdAt

    if (!createdAt) return ''

    return new Date(createdAt).toLocaleDateString('en-ZA', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    })
})


const personMemories = computed<PersonMemoryItem[]>(() => {
    const serverList = ((person.value as any)?.memories ?? []) as PersonMemoryItem[]
    const merged = [
        ...localMemories.value,
        ...fetchedMemories.value,
        ...serverList,
    ]

    const seen = new Set<string>()

    return merged.filter(memory => {
        if (!memory?.id || seen.has(memory.id)) return false
        seen.add(memory.id)
        return true
    })
})

watch(selectedLanguageCode, () => {
    if (open.value && props.personId) void loadRelationships(props.personId)
})

onMounted(loadTotems)
</script>
