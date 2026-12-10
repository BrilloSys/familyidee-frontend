
<template>
  <div class="space-y-6 text-[var(--portal-ink)]">
    <header class="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--portal-border)] pb-5">
      <div>
        <h1 class="text-2xl font-bold md:text-3xl">Office Admin</h1>
        <p class="mt-1 text-sm text-[var(--portal-muted)]">Manage family records, accounts and reference data.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <AddFamilyTreeModal v-if="activeSection === 'trees' && office?.isSuperAdmin" @created="refreshCurrentSection" />
        <UButton v-if="activeSection === 'overview' || activeSection === 'trees'" icon="i-lucide-refresh-cw"
          variant="outline" color="neutral" :loading="isRefreshing" @click="refreshCurrentSection">Refresh</UButton>
      </div>
    </header>

    <p v-if="officePending" role="status" class="text-sm text-[var(--portal-muted)]">Checking office access…</p>
    <div v-else-if="!navigation.length" class="rounded-xl border border-[var(--portal-border)] bg-[var(--portal-hover)] p-6">
      <p role="alert" class="text-sm">{{ officeError ? 'Office access could not be loaded.' : 'This account has no Office Admin permissions.' }}</p>
      <UButton to="/dashboard" variant="ghost" color="neutral" class="mt-2">Family dashboard</UButton>
    </div>
    <template v-else>
      <nav aria-label="Office sections" class="flex flex-wrap gap-2">
        <UButton v-for="item in navigation" :key="item.id" :icon="item.icon"
          :variant="activeSection === item.id ? 'soft' : 'ghost'" :color="activeSection === item.id ? 'primary' : 'neutral'"
          :aria-current="activeSection === item.id ? 'page' : undefined" @click="activeSection = item.id">{{ item.label }}</UButton>
      </nav>
      <div class="min-w-0">
        <!-- API error -->
        <div
          v-if="apiError"
          class="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700"
        >
          <div class="flex items-start gap-2">
            <AlertCircle class="w-5 h-5 shrink-0" />
            <div>
              <p class="font-semibold">Unable to load office data</p>
              <p class="mt-1">{{ apiError }}</p>
              <button
                @click="refreshCurrentSection"
                class="underline mt-2 font-semibold"
              >
                Try again
              </button>
            </div>
          </div>
        </div>

        <!-- Overview -->
        <section v-if="activeSection === 'overview'">
          <div class="mb-8">
            <h1 class="text-2xl font-bold">Office overview</h1>
            <p class="text-sm text-[var(--portal-muted)] mt-2">
              Manage family trees, source documents and platform administration.
            </p>
          </div>

          <div class="bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl p-5 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 class="font-semibold">Welcome to Office Administration</h3>
              <p class="text-sm text-[var(--portal-muted)] mt-1">
                Your central workspace for managing Family iDee.
              </p>
            </div>
            <button
              v-if="permitted('office.documents')"
              @click="activeSection = 'documents'"
              class="bg-[var(--portal-accent)] hover:bg-[var(--portal-accent-hover)] text-white rounded-lg px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <UploadCloud class="w-4 h-4" />
              Manage documents
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <div
              v-for="stat in stats"
              :key="stat.label"
              class="bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl p-5"
            >
              <div class="flex items-center justify-between">
                <p class="text-sm text-[var(--portal-muted)]">{{ stat.label }}</p>
                <component :is="stat.icon" class="w-5 h-5 text-[var(--portal-accent)]" />
              </div>
              <p class="text-3xl font-bold mt-4">
                {{ isOverviewLoading ? '...' : formatNumber(stat.value) }}
              </p>
              <p class="text-xs text-[var(--portal-muted)] mt-2">{{ stat.description }}</p>
            </div>
          </div>

          <div class="bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl p-6 mb-6">
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="font-semibold">Platform summary</h3>
                <p class="text-xs text-[var(--portal-muted)] mt-1">
                  Live figures from the Family iDee database.
                </p>
              </div>
              <span class="text-xs text-success bg-success/10 px-3 py-1.5 rounded-full">
                Live data
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p class="text-xs text-[var(--portal-muted)]">Invitations</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalInvitations) }}
                </p>
              </div>
              <div>
                <p class="text-xs text-[var(--portal-muted)]">Change requests</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalChangeRequests) }}
                </p>
              </div>
              <div>
                <p class="text-xs text-[var(--portal-muted)]">Activity log entries</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalAuditLogs) }}
                </p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div class="xl:col-span-3 bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl p-6">
              <h3 class="font-semibold mb-2">Office workspace</h3>
              <p class="text-xs text-[var(--portal-muted)] mb-5">
                Access the main administration areas.
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  v-for="item in quickActions"
                  :key="item.id"
                  @click="activeSection = item.id"
                  class="border border-[var(--portal-border)] rounded-xl p-4 text-left hover:border-[#E74B0C] hover:bg-[#FFFAF7] transition"
                >
                  <component :is="item.icon" class="w-6 h-6 text-[var(--portal-accent)] mb-3" />
                  <p class="font-semibold text-sm">{{ item.label }}</p>
                  <p class="text-xs text-[var(--portal-muted)] mt-1">{{ item.description }}</p>
                </button>
              </div>
            </div>

          </div>
        </section>

        <!-- Documents -->
        <section v-else-if="activeSection === 'documents'">
          <div class="mb-6">
            <h1 class="text-2xl font-bold">Document management</h1>
            <p class="text-sm text-[var(--portal-muted)] mt-2">
              Register source documents received from family tree suppliers.
            </p>
          </div>

          <div class="bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl p-6">
            <div class="flex items-center gap-3 mb-5">
              <FileUp class="w-6 h-6 text-[var(--portal-accent)]" />
              <div>
                <h3 class="font-semibold">Receive a family tree document</h3>

              </div>
            </div>

            <label class="border-2 border-dashed border-[var(--portal-border)] rounded-xl p-8 flex flex-col items-center text-center cursor-pointer hover:border-[#E74B0C] transition">
              <UploadCloud class="w-10 h-10 text-[var(--portal-accent)] mb-3" />
              <span class="font-semibold text-sm">
                {{ selectedFile ? selectedFile.name : 'Choose a document' }}
              </span>
              <span class="text-xs text-[var(--portal-muted)] mt-2">
                PDF, Word document or image
              </span>
              <input
                type="file"
                class="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                @change="selectFile"
              />
            </label>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <UFormField label="Document title"><UInput v-model="documentTitle" class="w-full" maxlength="200" /></UFormField>
              <UFormField label="Document type"><USelect v-model="documentType" :items="documentTypes" class="w-full" placeholder="Choose a type" /></UFormField>
            </div>
            <button
  type="button"
  @click="uploadDocument"
  :disabled="!selectedFile || isUploadingDocument"
  class="mt-4 w-full rounded-xl bg-[var(--portal-accent)] px-5 py-3 text-white font-semibold
         hover:bg-[var(--portal-accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed
         transition flex items-center justify-center gap-2"
>
  <LoaderCircle
    v-if="isUploadingDocument"
    class="h-5 w-5 animate-spin"
  />

  <UploadCloud
    v-else
    class="h-5 w-5"
  />

  {{ isUploadingDocument ? "Uploading document..." : "Upload Document" }}
</button>

<p
  v-if="uploadError"
  class="mt-3 text-sm text-red-600"
>
  {{ uploadError }}
</p>

<p
  v-if="uploadSuccess"
  class="mt-3 text-sm text-success"
>
  {{ uploadSuccess }}
</p>

            <div v-if="selectedFile" class="mt-4 flex items-center justify-between gap-3">
              <p class="text-sm text-[var(--portal-muted)]">{{ selectedFile.name }}</p>
              <button type="button" @click="selectedFile = null" class="text-sm text-red-600">
                Remove
              </button>
            </div>


<div class="mt-6">
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
    <div>
      <h3 class="text-base font-semibold text-[var(--portal-ink)]">
        Uploaded Documents
      </h3>
      <p class="text-xs text-[var(--portal-muted)] mt-1">
        Documents securely received by the office
      </p>
    </div>

    <button
      type="button"
      @click="loadDocuments"
      :disabled="isDocumentsLoading"
      class="inline-flex items-center gap-2 rounded-lg border border-[var(--portal-border)] px-3 py-2 text-sm hover:bg-[var(--portal-hover)] disabled:opacity-50"
    >
      <RefreshCw
        class="w-4 h-4"
        :class="{ 'animate-spin': isDocumentsLoading }"
      />
      Refresh
    </button>
  </div>

  <div
    v-if="documentsError"
    class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
  >
    {{ documentsError }}
  </div>

  <div
    v-if="isDocumentsLoading && documents.length === 0"
    class="rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)] p-8 text-center"
  >
    <LoaderCircle class="w-7 h-7 animate-spin mx-auto text-[var(--portal-muted)]" />
    <p class="text-sm text-[var(--portal-muted)] mt-3">
      Loading documents...
    </p>
  </div>

  <div
    v-else-if="documents.length === 0"
    class="rounded-xl border border-dashed border-[var(--portal-border)] bg-[var(--portal-panel)] p-8 text-center"
  >
    <FileUp class="w-9 h-9 mx-auto text-[var(--portal-muted)]" />
    <p class="text-sm font-semibold mt-3">
      No documents uploaded yet
    </p>
    <p class="text-xs text-[var(--portal-muted)] mt-1">
      Documents you upload will appear here.
    </p>
  </div>

  <div v-else class="space-y-3">
    <div
      v-for="document in documents"
      :key="document.id"
      class="rounded-xl border border-[var(--portal-border)] bg-[var(--portal-panel)] p-4"
    >
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-3 min-w-0">
          <div class="rounded-lg bg-[var(--portal-hover)] p-3 shrink-0">
            <FileUp class="w-5 h-5 text-[var(--portal-muted)]" />
          </div>

          <div class="min-w-0">
            <h4 class="font-semibold text-sm text-[var(--portal-ink)] break-words">
              {{ document.title }}
            </h4>

            <p class="text-xs text-[var(--portal-muted)] mt-1 break-all">
              {{ document.originalFileName }}
            </p>

            <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-[var(--portal-muted)]">
              <span>{{ formatFileSize(document.fileSize) }}</span>
              <span>{{ formatDate(document.uploadedAt) }}</span>
              <span v-if="document.documentType">
                {{ documentTypes.find(type => type.value === document.documentType)?.label ?? document.documentType }}
              </span>
              <span v-if="document.supplierName">
                {{ document.supplierName }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <USelect :model-value="document.status" :items="documentStatuses" size="sm" :aria-label="'Status for ' + document.title"
            @update:model-value="updateDocumentStatus(document.id, $event)" />

          <button
            v-if="isPreviewable(document)"
            type="button"
            @click="previewOfficeDocument(document)"
            class="rounded-lg border border-[var(--portal-border)] px-3 py-2 text-xs font-semibold hover:bg-[var(--portal-hover)]"
          >
            View
          </button>

          <button
            type="button"
            @click="downloadOfficeDocument(document)"
            class="rounded-lg bg-[var(--portal-accent)] px-3 py-2 text-xs font-semibold text-white hover:bg-[var(--portal-accent-hover)]"
          >
            Download
          </button>

          <button
            type="button"
            @click="documentToDelete = document"
            class="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>

  <p class="text-xs text-[var(--portal-muted)] mt-3">
    {{ documentTotal }} document(s) recorded.
  </p>
</div>

<AppDialog :open="!!previewDocument" :title="previewDocument?.title || 'Document preview'"
  :description="previewDocument?.originalFileName" size="preview"
  @update:open="$event || closeDocumentPreview()">
  <template #body>
    <div v-if="isPreviewLoading" class="grid justify-items-center gap-2 p-8 text-sm" role="status">
      <LoaderCircle class="size-6 animate-spin" />
      Loading preview…
    </div>
    <p v-else-if="previewError" class="text-sm text-red-700" role="alert">{{ previewError }}</p>
    <iframe v-else-if="previewUrl && previewDocument?.contentType === 'application/pdf'"
      :src="previewUrl" class="h-[min(64dvh,38rem)] w-full rounded-lg bg-[var(--portal-panel)]" title="Document preview" />
    <img v-else-if="previewUrl && previewDocument?.contentType.startsWith('image/')"
      :src="previewUrl" :alt="previewDocument.title" class="mx-auto max-h-[64dvh] max-w-full object-contain" />
  </template>
</AppDialog>

<AppDialog :open="!!documentToDelete" title="Delete document?" size="small" :busy="isDeletingDocument"
  @update:open="$event || (documentToDelete = null)">
  <template #body>
    <p class="text-sm break-words">Delete “{{ documentToDelete?.title }}” from the office archive?</p>
  </template>
  <template #footer>
    <UButton type="button" variant="ghost" color="neutral" :disabled="isDeletingDocument" @click="documentToDelete = null">Cancel</UButton>
    <UButton type="button" color="error" class="rounded-full" :loading="isDeletingDocument" @click="deleteOfficeDocument">Delete document</UButton>
  </template>
</AppDialog>

          </div>
        </section>

        <!-- Family trees -->
        <section v-else-if="activeSection === 'trees'">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 class="text-2xl font-bold">Family trees</h1>
              <p class="text-sm text-[var(--portal-muted)] mt-2">
                Search and view all family trees across Family iDee.
              </p>
            </div>

            <div class="relative">
              <Search class="w-4 h-4 absolute left-3 top-3 text-[#999186]" />
              <input
                v-model="treeSearch"
                placeholder="Search family trees or owners"
                class="border border-[var(--portal-border)] rounded-lg pl-9 pr-3 py-2.5 text-sm w-full sm:w-72 outline-none focus:border-[#E74B0C]"
              />
            </div>
          </div>

          <div class="bg-[var(--portal-panel)] border border-[var(--portal-border)] rounded-xl overflow-hidden">
            <div class="p-5 border-b border-[var(--portal-border)] flex justify-between items-center">
              <div>
                <h3 class="font-semibold">All family trees</h3>
                <p class="text-xs text-[var(--portal-muted)] mt-1">
                  {{ treeTotal }} tree(s) found
                </p>
              </div>
              <span class="text-xs text-success bg-success/10 px-3 py-1.5 rounded-full">
                Platform-wide access
              </span>
            </div>

            <div v-if="isTreesLoading" class="p-12 text-center text-sm text-[var(--portal-muted)]">
              <LoaderCircle class="w-7 h-7 animate-spin mx-auto mb-3" />
              Loading family trees...
            </div>

            <div v-else-if="treesError" class="p-10 text-center">
              <AlertCircle class="w-8 h-8 text-red-500 mx-auto mb-3" />
              <p class="font-semibold text-sm">Could not load family trees</p>
              <p class="text-sm text-[var(--portal-muted)] mt-2">{{ treesError }}</p>
              <button @click="loadTrees" class="mt-4 text-sm text-[#D9470D] font-semibold">
                Try again
              </button>
            </div>

            <div v-else-if="trees.length === 0" class="p-12 text-center">
              <GitBranch class="w-10 h-10 text-[#C7BFB3] mx-auto mb-3" />
              <p class="font-semibold">No family trees found</p>
              <p class="text-sm text-[var(--portal-muted)] mt-2">
                Try another search term.
              </p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left">
                <thead class="bg-[var(--portal-hover)] border-b border-[var(--portal-border)]">
                  <tr class="text-xs text-[var(--portal-muted)]">
                    <th class="px-5 py-4 font-semibold">Family tree</th>
                    <th class="px-5 py-4 font-semibold">Owner</th>
                    <th class="px-5 py-4 font-semibold">People</th>
                    <th class="px-5 py-4 font-semibold">Members</th>
                    <th class="px-5 py-4 font-semibold">Created</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="tree in trees"
                    :key="tree.id"
                    class="border-b border-[var(--portal-border)] last:border-0 hover:bg-[var(--portal-hover)]"
                  >
                    <td class="px-5 py-4">
                      <p class="font-semibold text-sm">{{ tree.name }}</p>
                      <p v-if="tree.description" class="text-xs text-[var(--portal-muted)] mt-1">
                        {{ tree.description }}
                      </p>
                      <p class="text-[10px] text-[var(--portal-muted)] mt-1">
                        {{ tree.id }}
                      </p>
                    </td>

                    <td class="px-5 py-4">
                      <p class="text-sm font-medium">
                        {{ tree.owner.firstName }} {{ tree.owner.lastName }}
                      </p>
                      <p class="text-xs text-[var(--portal-muted)] mt-1">
                        {{ tree.owner.email }}
                      </p>
                    </td>
                    <td class="px-5 py-4 text-sm font-semibold">
                      {{ tree.peopleCount }}
                    </td>
                    <td class="px-5 py-4 text-sm font-semibold">
                      {{ tree.memberCount }}
                    </td>
                    <td class="px-5 py-4 text-xs text-[var(--portal-muted)]">
                      {{ formatDate(tree.createdAt) }}
                    </td>
                       <td class="px-5 py-4">
          <button
            type="button"
            v-if="office?.isSuperAdmin"
            @click="openAddPersonDialog(tree)"
            class="rounded-lg px-3 py-2 text-xs font-semibold bg-[var(--portal-accent)] text-white hover:bg-[var(--portal-accent-hover)] whitespace-nowrap"
          >
            + Add People
          </button>
        </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="px-5 py-4 bg-[var(--portal-hover)] border-t border-[var(--portal-border)]">
              <p class="text-xs text-[var(--portal-muted)]">
                These records are read-only at this stage. Tree ownership and member permissions remain unchanged.
              </p>
            </div>
          </div>
        </section>

        <OfficeUsers v-else-if="activeSection === 'users' && office" :viewer-id="office.user.id" :is-super-admin="office.isSuperAdmin" />
        <OfficeRoles v-else-if="activeSection === 'admins'" />
        <OfficeCatalogs v-else-if="activeSection === 'catalogs'" />
        <OfficeAudit v-else-if="activeSection === 'audit'" />
      </div>
    </template>
  </div>
  <AddPersonDialog
  v-model:open="isAddPersonDialogOpen"
  :tree-id="selectedTreeForPeople?.id"
/>
</template>


<script setup lang="ts">
import { useOfficeAccess } from '~/composables/useOfficeAccess'
import { useLookupOptions } from '~/composables/usePortalLookups'
import {
  computed,
  onUnmounted,
  ref,
  watch
} from "vue";

import AddFamilyTreeModal from "~/components/AddFamilyTreeModal.vue";
import AddPersonDialog from "~/components/Dialogs/AddPersonDialog.vue";
import OfficeUsers from './OfficeUsers.vue'
import OfficeRoles from './OfficeRoles.vue'
import OfficeCatalogs from './OfficeCatalogs.vue'
import OfficeAudit from './OfficeAudit.vue'

import {
  FileUp,
  GitBranch,
  Users,
  History
} from "lucide-vue-next";


// =====================================================
// TYPES
// =====================================================

interface OverviewData {
  totalTrees: number;
  totalPeople: number;
  totalUsers: number;
  totalTreeMembers: number;
  totalInvitations: number;
  totalChangeRequests: number;
  totalAuditLogs: number;
}

interface FamilyTree {
  id: string;
  name: string;
  description: string | null;
  ownerId: string;
  owner: {
    firstName: string;
    lastName: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  peopleCount: number;
  memberCount: number;
}

interface TreesResponse {
  totalCount: number;
  trees: FamilyTree[];
}

interface OfficeDocument {
  id: string;
  title: string;
  description?: string | null;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  documentType?: string | null;
  treeId?: string | null;
  treeName?: string | null;
  status: string;
  supplierName?: string | null;
  uploadedAt: string;
  updatedAt?: string | null;
}

interface DocumentsResponse {
  totalCount: number;
  documents: OfficeDocument[];
}

// =====================================================
// CONFIGURATION
// =====================================================

const { data: office, isPending: officePending, error: officeError } = useOfficeAccess();
const permitted = (permission: string) => office.value?.permissions.includes(permission) === true;

// =====================================================
// GENERAL DASHBOARD STATE
// =====================================================

const activeSection = ref("");

const overview = ref<OverviewData | null>(null);

const trees = ref<FamilyTree[]>([]);
const treeTotal = ref(0);
const treeSearch = ref("");

const isOverviewLoading = ref(false);
const isTreesLoading = ref(false);
const isRefreshing = ref(false);

const apiError = ref("");
const treesError = ref("");

// =====================================================
// SUPPLIER TREE PERSON CAPTURE
// =====================================================

// The selected supplier tree whose people are being captured.
const selectedTreeForPeople = ref<FamilyTree | null>(null);

// Controls the existing Add Person dialog.
const isAddPersonDialogOpen = ref(false);

function openAddPersonDialog(tree: FamilyTree) {
  selectedTreeForPeople.value = tree;
  isAddPersonDialogOpen.value = true;
}

// Refresh tree counts and overview when the dialog closes.
// This also handles a successful person addition.
watch(isAddPersonDialogOpen, async (isOpen, wasOpen) => {
  if (wasOpen && !isOpen) {
    await Promise.all([
      loadTrees(),
      loadOverview()
    ]);

    selectedTreeForPeople.value = null;
  }
});

// =====================================================
// DOCUMENT MANAGEMENT STATE
// =====================================================

const documents = ref<OfficeDocument[]>([]);
const documentTotal = ref(0);

const documentSearch = ref("");
const documentStatus = ref("");

const selectedFile = ref<File | null>(null);
const documentTitle = ref("");
const documentDescription = ref("");
const documentType = ref("");
const documentTypes = useLookupOptions('document-types');
const documentStatuses = useLookupOptions<string>('document-statuses', ['Pending', 'Processing', 'Processed', 'Archived']);
const supplierName = ref("");
const documentTreeId = ref("");

const isDocumentsLoading = ref(false);
const isUploadingDocument = ref(false);
const isDeletingDocument = ref(false);

const documentsError = ref("");
const uploadError = ref("");
const uploadSuccess = ref("");

const fileInput = ref<HTMLInputElement | null>(null);

// Document preview
const previewDocument = ref<OfficeDocument | null>(null);
const documentToDelete = ref<OfficeDocument | null>(null);
let previewRequest: AbortController | undefined;
const previewUrl = ref("");
const previewError = ref("");
const isPreviewLoading = ref(false);

// =====================================================
// USER DETAILS
// =====================================================

const navigation = computed(() => [
  { id: 'overview', label: 'Overview', icon: 'i-lucide-layout-dashboard', permission: 'office.overview' },
  { id: 'documents', label: 'Documents', icon: 'i-lucide-file-up', permission: 'office.documents' },
  { id: 'trees', label: 'Family trees', icon: 'i-lucide-git-branch', permission: 'office.trees' },
  { id: 'users', label: 'User accounts', icon: 'i-lucide-users', permission: 'office.users' },
  { id: 'admins', label: 'Roles and permissions', icon: 'i-lucide-shield-check', permission: 'office.roles' },
  { id: 'catalogs', label: 'Reference catalogs', icon: 'i-lucide-book-open', permission: 'office.lookups' },
  { id: 'audit', label: 'Audit logs', icon: 'i-lucide-history', permission: 'office.audit' },
].filter(item => permitted(item.permission)));

const quickActions = computed(() => [
  { id: 'documents', label: 'Documents', description: 'Upload and review family documents.', icon: FileUp, permission: 'office.documents' },
  { id: 'trees', label: 'Family trees', description: 'View the platform’s registered trees.', icon: GitBranch, permission: 'office.trees' },
  { id: 'users', label: 'User accounts', description: 'Manage registered accounts.', icon: Users, permission: 'office.users' },
  { id: 'audit', label: 'Audit logs', description: 'Review changes made in Office Admin.', icon: History, permission: 'office.audit' },
].filter(item => permitted(item.permission)));

const stats = computed(() => [
  {
    label: "Total family trees",
    value: overview.value?.totalTrees,
    description: "Across the entire platform",
    icon: GitBranch
  },
  {
    label: "Registered users",
    value: overview.value?.totalUsers,
    description: "All registered accounts",
    icon: Users
  },
  {
    label: "People in trees",
    value: overview.value?.totalPeople,
    description: "People recorded across all trees",
    icon: GitBranch
  },
  {
    label: "Tree members",
    value: overview.value?.totalTreeMembers,
    description: "Membership records across trees",
    icon: Users
  }
]);

function formatNumber(value?: number) {
  return value == null
    ? "—"
    : new Intl.NumberFormat().format(value);
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-ZA", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(date);
}

function getErrorMessage(error: any) {
  return (
    error?.data?.message ||
    error?.data?.title ||
    error?.message ||
    "An unexpected error occurred."
  );
}

function formatFileSize(bytes?: number) {
  if (bytes == null || bytes < 0) return "—";
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  const size = bytes / Math.pow(1024, index);

  return `${size.toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
}

// =====================================================
// OVERVIEW
// =====================================================

async function loadOverview() {
  isOverviewLoading.value = true;
  apiError.value = "";

  try {
    overview.value = await $fetch<OverviewData>(
      "/api/office-admin/overview",
      {
        credentials: "include"
      }
    );
  } catch (error: any) {
    apiError.value = getErrorMessage(error);
  } finally {
    isOverviewLoading.value = false;
  }
}

// =====================================================
// FAMILY TREES
// =====================================================

async function loadTrees() {
  isTreesLoading.value = true;
  treesError.value = "";

  try {
    const response = await $fetch<TreesResponse>(
      "/api/office-admin/trees",
      {
        credentials: "include",
        query: treeSearch.value.trim()
          ? { search: treeSearch.value.trim() }
          : undefined
      }
    );

    trees.value = response.trees ?? [];
    treeTotal.value = response.totalCount ?? trees.value.length;
  } catch (error: any) {
    treesError.value = getErrorMessage(error);
  } finally {
    isTreesLoading.value = false;
  }
}

// =====================================================
// DOCUMENT LIST
// =====================================================

async function loadDocuments() {
  isDocumentsLoading.value = true;
  documentsError.value = "";

  try {
    const query: Record<string, string> = {};

    if (documentSearch.value.trim()) {
      query.search = documentSearch.value.trim();
    }

    if (documentStatus.value) {
      query.status = documentStatus.value;
    }

    const response = await $fetch<DocumentsResponse>(
      "/api/office-admin/documents",
      {
        credentials: "include",
        query
      }
    );

    documents.value = response.documents ?? [];

    documentTotal.value =
      response.totalCount ?? documents.value.length;

  } catch (error: any) {
    documentsError.value = getErrorMessage(error);
  } finally {
    isDocumentsLoading.value = false;
  }
}

// =====================================================
// SELECT DOCUMENT
// =====================================================

function selectFile(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0] ?? null;

  uploadError.value = "";
  uploadSuccess.value = "";

  if (!file) {
    selectedFile.value = null;
    return;
  }

  const allowedExtensions = [
    ".pdf",
    ".doc",
    ".docx",
    ".jpg",
    ".jpeg",
    ".png"
  ];

  const extension = file.name
    .substring(file.name.lastIndexOf("."))
    .toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    uploadError.value =
      "Unsupported file type. Please select a PDF, Word document or image.";

    selectedFile.value = null;
    target.value = "";
    return;
  }

  const maxSize = 25 * 1024 * 1024;

  if (file.size > maxSize) {
    uploadError.value =
      "The document exceeds the maximum upload size of 25 MB.";

    selectedFile.value = null;
    target.value = "";
    return;
  }

  selectedFile.value = file;

  if (!documentTitle.value.trim()) {
    documentTitle.value = file.name.replace(/\.[^/.]+$/, "");
  }
}

// =====================================================
// UPLOAD DOCUMENT
// =====================================================

async function uploadDocument() {
  uploadError.value = "";
  uploadSuccess.value = "";

  if (!selectedFile.value) {
    uploadError.value = "Please select a document first.";
    return;
  }

  if (!documentTitle.value.trim()) {
    uploadError.value = "Please enter a document title.";
    return;
  }

  const formData = new FormData();

  formData.append("file", selectedFile.value);
  formData.append("title", documentTitle.value.trim());

  if (documentDescription.value.trim()) {
    formData.append("description", documentDescription.value.trim());
  }

  if (documentType.value.trim()) {
    formData.append("documentType", documentType.value.trim());
  }

  if (supplierName.value.trim()) {
    formData.append("supplierName", supplierName.value.trim());
  }

  if (documentTreeId.value) {
    formData.append("treeId", documentTreeId.value);
  }

  isUploadingDocument.value = true;

  try {
    await $fetch(
      "/api/office-admin/documents",
      {
        method: "POST",
        credentials: "include",
        body: formData
      }
    );

    uploadSuccess.value = "Document uploaded successfully.";

    selectedFile.value = null;
    documentTitle.value = "";
    documentDescription.value = "";
    documentType.value = "";
    supplierName.value = "";
    documentTreeId.value = "";

    if (fileInput.value) {
      fileInput.value.value = "";
    }

    await loadDocuments();
    await loadOverview();

  } catch (error: any) {
    uploadError.value = getErrorMessage(error);
  } finally {
    isUploadingDocument.value = false;
  }
}

// =====================================================
// DOCUMENT PREVIEW
// =====================================================

function isPreviewable(document: OfficeDocument) {
  const contentType = document.contentType?.toLowerCase() ?? "";

  return (
    contentType === "application/pdf" ||
    contentType.startsWith("image/")
  );
}

async function previewOfficeDocument(
  document: OfficeDocument
) {
  closeDocumentPreview();

  if (!isPreviewable(document)) {
    previewError.value =
      "Word documents cannot be previewed here. Please download the document instead.";

    previewDocument.value = document;
    return;
  }

  previewDocument.value = document;
  previewError.value = "";
  isPreviewLoading.value = true;
  const request = new AbortController();
  previewRequest = request;

  try {
    const response = await fetch(
      `/api/office-admin/documents/${document.id}/preview`,
      {
        method: "GET",
        credentials: "include",
        signal: request.signal
      }
    );

    if (!response.ok) {
      let message = "Unable to preview this document.";

      try {
        const result = await response.json();
        message = result.message || result.title || message;
      } catch {
        // Keep default message
      }

      throw new Error(message);
    }

    const blob = await response.blob();

    if (!request.signal.aborted) previewUrl.value = URL.createObjectURL(blob);

  } catch (error: any) {
    if (request.signal.aborted) return;
    previewError.value =
      error?.message || "Unable to preview this document.";
  } finally {
    if (previewRequest === request) isPreviewLoading.value = false;
  }
}

function closeDocumentPreview() {
  previewRequest?.abort();
  previewRequest = undefined;
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
  }

  previewUrl.value = "";
  previewDocument.value = null;
  previewError.value = "";
  isPreviewLoading.value = false;
}

// =====================================================
// DOWNLOAD DOCUMENT
// =====================================================

async function downloadOfficeDocument(
  document: OfficeDocument
) {
  documentsError.value = "";

  try {
    const response = await fetch(
      `/api/office-admin/documents/${document.id}/download`,
      {
        method: "GET",
        credentials: "include"
      }
    );

    if (!response.ok) {
      let message = "Unable to download this document.";

      try {
        const result = await response.json();
        message = result.message || result.title || message;
      } catch {
        // Keep default message
      }

      throw new Error(message);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const link = window.document.createElement("a");

    link.href = url;
    link.download = document.originalFileName || document.title;

    window.document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

  } catch (error: any) {
    documentsError.value =
      error?.message || "Unable to download this document.";
  }
}

// =====================================================
// LINK DOCUMENT TO FAMILY TREE
// =====================================================

async function linkDocumentToTree(
  documentId: string,
  treeId: string | null
) {
  documentsError.value = "";

  try {
    await $fetch(
      `/api/office-admin/documents/${documentId}/link-tree`,
      {
        method: "PUT",
        credentials: "include",
        body: { treeId }
      }
    );

    await loadDocuments();

    uploadSuccess.value =
      "Document linked to the family tree successfully.";

  } catch (error: any) {
    documentsError.value = getErrorMessage(error);
  }
}

// =====================================================
// UPDATE DOCUMENT STATUS
// =====================================================

async function updateDocumentStatus(
  documentId: string,
  status: string
) {
  documentsError.value = "";

  try {
    await $fetch(
      `/api/office-admin/documents/${documentId}/status`,
      {
        method: "PUT",
        credentials: "include",
        body: { status }
      }
    );

    await loadDocuments();

  } catch (error: any) {
    documentsError.value = getErrorMessage(error);
  }
}

// =====================================================
// DELETE DOCUMENT
// =====================================================

async function deleteOfficeDocument() {
  const document = documentToDelete.value;
  if (!document || isDeletingDocument.value) return;

  isDeletingDocument.value = true;
  documentsError.value = "";

  try {
    await $fetch(
      `/api/office-admin/documents/${document.id}`,
      {
        method: "DELETE",
        credentials: "include"
      }
    );

    if (previewDocument.value?.id === document.id) {
      closeDocumentPreview();
    }

    await loadDocuments();
    await loadOverview();

  } catch (error: any) {
    documentsError.value = getErrorMessage(error);
  } finally {
    documentToDelete.value = null;
    isDeletingDocument.value = false;
  }
}

// =====================================================
// REFRESH
// =====================================================

async function refreshCurrentSection() {
  isRefreshing.value = true;

  try {
    switch (activeSection.value) {
      case "trees":
        await loadTrees();
        break;

      case "documents":
        await loadDocuments();
        break;

      case "overview":
      default:
        await loadOverview();
        break;
    }
  } finally {
    isRefreshing.value = false;
  }
}

// =====================================================
// NAVIGATION ACTIONS
// =====================================================

let treeSearchTimer: ReturnType<typeof setTimeout> | undefined;
let documentSearchTimer: ReturnType<typeof setTimeout> | undefined;

watch(treeSearch, () => {
  if (treeSearchTimer) {
    clearTimeout(treeSearchTimer);
  }

  treeSearchTimer = setTimeout(() => {
    loadTrees();
  }, 350);
});

watch(
  [documentSearch, documentStatus],
  () => {
    if (documentSearchTimer) {
      clearTimeout(documentSearchTimer);
    }

    documentSearchTimer = setTimeout(() => {
      loadDocuments();
    }, 350);
  }
);

// =====================================================
// SECTION WATCHER
// =====================================================

watch(activeSection, (section) => {
  if (section === "trees" && trees.value.length === 0) {
    loadTrees();
  }

  if (section === "documents" && documents.value.length === 0) {
    loadDocuments();
  }

  if (section === "overview" && !overview.value) {
    loadOverview();
  }
});

// =====================================================
// INITIAL LOAD
// =====================================================

watch(navigation, items => {
  if (!items.some(item => item.id === activeSection.value))
    activeSection.value = items[0]?.id ?? '';
}, { immediate: true });

// =====================================================
// CLEANUP
// =====================================================

onUnmounted(() => {
  if (treeSearchTimer) {
    clearTimeout(treeSearchTimer);
  }

  if (documentSearchTimer) {
    clearTimeout(documentSearchTimer);
  }

  closeDocumentPreview();
});
</script>
