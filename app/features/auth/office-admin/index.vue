
<template>
  <div class="min-h-screen bg-[#F7F7F5] flex text-[#25231F]">
    <!-- Sidebar -->
    <aside class="w-64 bg-white border-r border-[#E9E6DF] min-h-screen flex flex-col shrink-0">
      <div class="px-6 py-6 border-b border-[#E9E6DF]">
        <div class="flex items-center gap-3">
          <img src="/images/Vector.svg" class="w-9" alt="Family iDee" />
          <div>
            <h1 class="font-bold text-lg">Family iDee</h1>
            <p class="text-xs text-[#8A8378]">Office Administration</p>
          </div>
        </div>
      </div>

      <div class="px-5 py-5">
        <div class="bg-[#FFF3EC] rounded-lg p-3">
          <div class="flex items-center gap-2">
            <ShieldCheck class="w-5 h-5 text-[#E74B0C]" />
            <span class="text-sm font-semibold">Super Admin</span>
          </div>
          <p class="text-xs text-[#8A8378] mt-1">Global platform access</p>
        </div>
      </div>

      <nav class="px-3 flex-1">
        <p class="px-3 mb-2 text-[10px] font-bold tracking-widest text-[#A49D91]">
          WORKSPACE
        </p>

        <button
          v-for="item in navigation"
          :key="item.id"
          @click="activeSection = item.id"
          class="w-full flex items-center gap-3 px-3 py-3 rounded-lg mb-1 text-sm transition"
          :class="activeSection === item.id
            ? 'bg-[#FFF0E8] text-[#D9470D] font-semibold'
            : 'text-[#625D55] hover:bg-[#F7F6F3]'"
        >
          <component :is="item.icon" class="w-5 h-5" />
          {{ item.label }}
        </button>
      </nav>

      <div class="p-4 border-t border-[#E9E6DF]">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-[#FCE4D8] flex items-center justify-center text-[#C9430C] font-bold">
            {{ initials }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold truncate">{{ displayName }}</p>
            <p class="text-xs text-[#8A8378] truncate">{{ displayEmail }}</p>
          </div>
        </div>
        <button
          @click="goToDashboard"
          class="mt-4 text-sm text-[#777168] hover:text-[#E74B0C] flex items-center gap-2"
        >
          <ArrowLeft class="w-4 h-4" />
          Family dashboard
        </button>
      </div>
    </aside>

    <!-- Main content -->
    <main class="flex-1 min-w-0">
      <header class="h-[76px] bg-white border-b border-[#E9E6DF] px-8 flex items-center justify-between">
        <div>
          <p class="text-xs text-[#999186]">Family iDee / Office</p>
          <h2 class="font-semibold text-lg">{{ activeTitle }}</h2>
        </div>

       <div class="flex items-center gap-3">
  <AddFamilyTreeModal
    v-if="activeSection === 'trees'"
    @created="refreshCurrentSection"
  />

  <button
    v-if="activeSection === 'overview' || activeSection === 'trees'"
    @click="refreshCurrentSection"
    :disabled="isRefreshing"
    class="border border-[#DDD8CE] rounded-lg px-3 py-2 text-sm hover:bg-[#F7F6F3] disabled:opacity-50"
  >
    <span class="flex items-center gap-2">
      <RefreshCw
        class="w-4 h-4"
        :class="{ 'animate-spin': isRefreshing }"
      />
      Refresh
    </span>
  </button>
</div>
      </header>

      <div class="p-5 md:p-8 max-w-[1500px] mx-auto">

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
            <p class="text-sm text-[#817B71] mt-2">
              Manage family trees, source documents and platform administration.
            </p>
          </div>

          <div class="bg-white border border-[#EAE6DE] rounded-xl p-5 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 class="font-semibold">Welcome to Office Administration</h3>
              <p class="text-sm text-[#817B71] mt-1">
                Your central workspace for managing Family iDee.
              </p>
            </div>
            <button
              @click="activeSection = 'documents'"
              class="bg-[#E74B0C] hover:bg-[#CF4209] text-white rounded-lg px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <UploadCloud class="w-4 h-4" />
              Manage documents
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            <div
              v-for="stat in stats"
              :key="stat.label"
              class="bg-white border border-[#EAE6DE] rounded-xl p-5"
            >
              <div class="flex items-center justify-between">
                <p class="text-sm text-[#817B71]">{{ stat.label }}</p>
                <component :is="stat.icon" class="w-5 h-5 text-[#E74B0C]" />
              </div>
              <p class="text-3xl font-bold mt-4">
                {{ isOverviewLoading ? '...' : formatNumber(stat.value) }}
              </p>
              <p class="text-xs text-[#A49D91] mt-2">{{ stat.description }}</p>
            </div>
          </div>

          <div class="bg-white border border-[#EAE6DE] rounded-xl p-6 mb-6">
            <div class="flex items-center justify-between mb-5">
              <div>
                <h3 class="font-semibold">Platform summary</h3>
                <p class="text-xs text-[#817B71] mt-1">
                  Live figures from the Family iDee database.
                </p>
              </div>
              <span class="text-xs text-[#527B55] bg-[#EDF6ED] px-3 py-1.5 rounded-full">
                Live data
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p class="text-xs text-[#817B71]">Invitations</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalInvitations) }}
                </p>
              </div>
              <div>
                <p class="text-xs text-[#817B71]">Change requests</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalChangeRequests) }}
                </p>
              </div>
              <div>
                <p class="text-xs text-[#817B71]">Activity log entries</p>
                <p class="text-xl font-bold mt-1">
                  {{ isOverviewLoading ? '...' : formatNumber(overview?.totalAuditLogs) }}
                </p>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 xl:grid-cols-3 gap-5">
            <div class="xl:col-span-2 bg-white border border-[#EAE6DE] rounded-xl p-6">
              <h3 class="font-semibold mb-2">Office workspace</h3>
              <p class="text-xs text-[#817B71] mb-5">
                Access the main administration areas.
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  v-for="item in quickActions"
                  :key="item.id"
                  @click="activeSection = item.id"
                  class="border border-[#EAE6DE] rounded-xl p-4 text-left hover:border-[#E74B0C] hover:bg-[#FFFAF7] transition"
                >
                  <component :is="item.icon" class="w-6 h-6 text-[#E74B0C] mb-3" />
                  <p class="font-semibold text-sm">{{ item.label }}</p>
                  <p class="text-xs text-[#817B71] mt-1">{{ item.description }}</p>
                </button>
              </div>
            </div>

            <div class="bg-white border border-[#EAE6DE] rounded-xl p-6">
              <h3 class="font-semibold">Office account</h3>
              <div class="mt-5 flex items-center gap-3">
                <div class="w-12 h-12 rounded-full bg-[#FCE4D8] flex items-center justify-center text-[#C9430C] font-bold">
                  {{ initials }}
                </div>
                <div class="min-w-0">
                  <p class="font-semibold text-sm">{{ displayName }}</p>
                  <p class="text-xs text-[#817B71] truncate">{{ displayEmail }}</p>
                </div>
              </div>
              <div class="mt-5 pt-4 border-t border-[#EEEAE3]">
                <p class="text-xs text-[#817B71]">Account role</p>
                <p class="font-semibold text-sm mt-1">Super Admin</p>
                <p class="text-xs text-[#817B71] mt-3">
                  Global administration privileges
                </p>
              </div>
            </div>
          </div>
        </section>

        <!-- Documents -->
        <section v-else-if="activeSection === 'documents'">
          <div class="mb-6">
            <h1 class="text-2xl font-bold">Document management</h1>
            <p class="text-sm text-[#817B71] mt-2">
              Register source documents received from family tree suppliers.
            </p>
          </div>

          <div class="bg-white border border-[#EAE6DE] rounded-xl p-6">
            <div class="flex items-center gap-3 mb-5">
              <FileUp class="w-6 h-6 text-[#E74B0C]" />
              <div>
                <h3 class="font-semibold">Receive a family tree document</h3>
                <p class="text-xs text-[#817B71]">
                  Secure source document upload will be connected next.
                </p>
              </div>
            </div>

            <label class="border-2 border-dashed border-[#DED8CE] rounded-xl p-8 flex flex-col items-center text-center cursor-pointer hover:border-[#E74B0C] transition">
              <UploadCloud class="w-10 h-10 text-[#E74B0C] mb-3" />
              <span class="font-semibold text-sm">
                {{ selectedFile ? selectedFile.name : 'Choose a document' }}
              </span>
              <span class="text-xs text-[#817B71] mt-2">
                PDF, Word document or image
              </span>
              <input
                type="file"
                class="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                @change="selectFile"
              />
            </label>
            <button
  type="button"
  @click="uploadDocument"
  :disabled="!selectedFile || isUploadingDocument"
  class="mt-4 w-full rounded-xl bg-[#6B5D43] px-5 py-3 text-white font-semibold
         hover:bg-[#554832] disabled:opacity-50 disabled:cursor-not-allowed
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
  class="mt-3 text-sm text-green-700"
>
  {{ uploadSuccess }}
</p>

            <div v-if="selectedFile" class="mt-4 flex items-center justify-between gap-3">
              <p class="text-sm text-[#625D55]">{{ selectedFile.name }}</p>
              <button type="button" @click="selectedFile = null" class="text-sm text-red-600">
                Remove
              </button>
            </div>

          
<div class="mt-6">
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
    <div>
      <h3 class="text-base font-semibold text-[#25231F]">
        Uploaded Documents
      </h3>
      <p class="text-xs text-[#817B71] mt-1">
        Documents securely received by the office
      </p>
    </div>

    <button
      type="button"
      @click="loadDocuments"
      :disabled="isDocumentsLoading"
      class="inline-flex items-center gap-2 rounded-lg border border-[#E2D7BD] px-3 py-2 text-sm hover:bg-[#F5EEDF] disabled:opacity-50"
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
    class="rounded-xl border border-[#E2D7BD] bg-white p-8 text-center"
  >
    <LoaderCircle class="w-7 h-7 animate-spin mx-auto text-[#817B71]" />
    <p class="text-sm text-[#817B71] mt-3">
      Loading documents...
    </p>
  </div>

  <div
    v-else-if="documents.length === 0"
    class="rounded-xl border border-dashed border-[#D8CBB2] bg-white p-8 text-center"
  >
    <FileUp class="w-9 h-9 mx-auto text-[#A69A83]" />
    <p class="text-sm font-semibold mt-3">
      No documents uploaded yet
    </p>
    <p class="text-xs text-[#817B71] mt-1">
      Documents you upload will appear here.
    </p>
  </div>

  <div v-else class="space-y-3">
    <div
      v-for="document in documents"
      :key="document.id"
      class="rounded-xl border border-[#E2D7BD] bg-white p-4"
    >
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-3 min-w-0">
          <div class="rounded-lg bg-[#F5EEDF] p-3 shrink-0">
            <FileUp class="w-5 h-5 text-[#6B5D43]" />
          </div>

          <div class="min-w-0">
            <h4 class="font-semibold text-sm text-[#25231F] break-words">
              {{ document.title }}
            </h4>

            <p class="text-xs text-[#817B71] mt-1 break-all">
              {{ document.originalFileName }}
            </p>

            <div class="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-[#817B71]">
              <span>{{ formatFileSize(document.fileSize) }}</span>
              <span>{{ formatDate(document.uploadedAt) }}</span>
              <span v-if="document.documentType">
                {{ document.documentType }}
              </span>
              <span v-if="document.supplierName">
                {{ document.supplierName }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-full bg-[#F5EEDF] px-3 py-1 text-xs font-medium text-[#6B5D43]"
          >
            {{ document.status }}
          </span>

          <button
            v-if="isPreviewable(document)"
            type="button"
            @click="previewOfficeDocument(document)"
            class="rounded-lg border border-[#E2D7BD] px-3 py-2 text-xs font-semibold hover:bg-[#F5EEDF]"
          >
            View
          </button>

          <button
            type="button"
            @click="downloadOfficeDocument(document)"
            class="rounded-lg bg-[#6B5D43] px-3 py-2 text-xs font-semibold text-white hover:bg-[#554832]"
          >
            Download
          </button>

          <button
            type="button"
            @click="deleteOfficeDocument(document)"
            class="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>

  <p class="text-xs text-[#817B71] mt-3">
    {{ documentTotal }} document(s) recorded.
  </p>
</div>

<!-- Document preview modal -->
<div
  v-if="previewDocument"
  class="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-3 sm:p-6"
  @click.self="closeDocumentPreview"
>
  <div class="bg-white rounded-xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
    <div class="flex items-center justify-between gap-3 border-b border-[#E2D7BD] p-4">
      <div class="min-w-0">
        <h3 class="font-semibold text-sm truncate">
          {{ previewDocument.title }}
        </h3>
        <p class="text-xs text-[#817B71]">
          {{ previewDocument.originalFileName }}
        </p>
      </div>

      <button
        type="button"
        @click="closeDocumentPreview"
        class="rounded-lg border border-[#E2D7BD] px-3 py-2 text-sm"
      >
        Close
      </button>
    </div>

    <div class="flex-1 min-h-[350px] overflow-auto bg-[#F5F5F5] flex items-center justify-center p-3">
      <div v-if="isPreviewLoading" class="text-center">
        <LoaderCircle class="w-8 h-8 animate-spin mx-auto" />
        <p class="text-sm mt-2">Loading preview...</p>
      </div>

      <p
        v-else-if="previewError"
        class="text-sm text-red-600 text-center"
      >
        {{ previewError }}
      </p>

      <iframe
        v-else-if="previewUrl && previewDocument.contentType === 'application/pdf'"
        :src="previewUrl"
        class="w-full h-[70vh] bg-white"
        title="Document preview"
      />

      <img
        v-else-if="previewUrl && previewDocument.contentType.startsWith('image/')"
        :src="previewUrl"
        :alt="previewDocument.title"
        class="max-w-full max-h-[70vh] object-contain"
      />
    </div>
  </div>
</div>

          </div>
        </section>

        <!-- Family trees -->
        <section v-else-if="activeSection === 'trees'">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 class="text-2xl font-bold">Family trees</h1>
              <p class="text-sm text-[#817B71] mt-2">
                Search and view all family trees across Family iDee.
              </p>
            </div>

            <div class="relative">
              <Search class="w-4 h-4 absolute left-3 top-3 text-[#999186]" />
              <input
                v-model="treeSearch"
                placeholder="Search family trees or owners"
                class="border border-[#DDD8CE] rounded-lg pl-9 pr-3 py-2.5 text-sm w-full sm:w-72 outline-none focus:border-[#E74B0C]"
              />
            </div>
          </div>

          <div class="bg-white border border-[#EAE6DE] rounded-xl overflow-hidden">
            <div class="p-5 border-b border-[#EAE6DE] flex justify-between items-center">
              <div>
                <h3 class="font-semibold">All family trees</h3>
                <p class="text-xs text-[#817B71] mt-1">
                  {{ treeTotal }} tree(s) found
                </p>
              </div>
              <span class="text-xs text-[#527B55] bg-[#EDF6ED] px-3 py-1.5 rounded-full">
                Platform-wide access
              </span>
            </div>

            <div v-if="isTreesLoading" class="p-12 text-center text-sm text-[#817B71]">
              <LoaderCircle class="w-7 h-7 animate-spin mx-auto mb-3" />
              Loading family trees...
            </div>

            <div v-else-if="treesError" class="p-10 text-center">
              <AlertCircle class="w-8 h-8 text-red-500 mx-auto mb-3" />
              <p class="font-semibold text-sm">Could not load family trees</p>
              <p class="text-sm text-[#817B71] mt-2">{{ treesError }}</p>
              <button @click="loadTrees" class="mt-4 text-sm text-[#D9470D] font-semibold">
                Try again
              </button>
            </div>

            <div v-else-if="trees.length === 0" class="p-12 text-center">
              <GitBranch class="w-10 h-10 text-[#C7BFB3] mx-auto mb-3" />
              <p class="font-semibold">No family trees found</p>
              <p class="text-sm text-[#817B71] mt-2">
                Try another search term.
              </p>
            </div>

            <div v-else class="overflow-x-auto">
              <table class="w-full text-left">
                <thead class="bg-[#FAF9F6] border-b border-[#EAE6DE]">
                  <tr class="text-xs text-[#817B71]">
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
                    class="border-b border-[#F0EDE7] last:border-0 hover:bg-[#FFFCF8]"
                  >
                    <td class="px-5 py-4">
                      <p class="font-semibold text-sm">{{ tree.name }}</p>
                      <p v-if="tree.description" class="text-xs text-[#817B71] mt-1">
                        {{ tree.description }}
                      </p>
                      <p class="text-[10px] text-[#A49D91] mt-1">
                        {{ tree.id }}
                      </p>
                    </td>
                    
                    <td class="px-5 py-4">
                      <p class="text-sm font-medium">
                        {{ tree.owner.firstName }} {{ tree.owner.lastName }}
                      </p>
                      <p class="text-xs text-[#817B71] mt-1">
                        {{ tree.owner.email }}
                      </p>
                    </td>
                    <td class="px-5 py-4 text-sm font-semibold">
                      {{ tree.peopleCount }}
                    </td>
                    <td class="px-5 py-4 text-sm font-semibold">
                      {{ tree.memberCount }}
                    </td>
                    <td class="px-5 py-4 text-xs text-[#817B71]">
                      {{ formatDate(tree.createdAt) }}
                    </td>
                       <td class="px-5 py-4">
          <button
            type="button"
            @click="openAddPersonDialog(tree)"
            class="rounded-lg px-3 py-2 text-xs font-semibold bg-[#D9470D] text-white hover:bg-[#BD3D0B] whitespace-nowrap"
          >
            + Add People
          </button>
        </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="px-5 py-4 bg-[#FAF9F6] border-t border-[#EAE6DE]">
              <p class="text-xs text-[#817B71]">
                These records are read-only at this stage. Tree ownership and member permissions remain unchanged.
              </p>
            </div>
          </div>
        </section>

        <!-- Users -->
        <section v-else-if="activeSection === 'users'">
          <div class="mb-6">
            <h1 class="text-2xl font-bold">Users and tree owners</h1>
            <p class="text-sm text-[#817B71] mt-2">
              View registered users, family tree owners and suppliers.
            </p>
          </div>
          <div class="bg-white border border-[#EAE6DE] rounded-xl p-6">
            <Users class="w-6 h-6 text-[#E74B0C] mb-4" />
            <h3 class="font-semibold">Platform users</h3>
            <p class="text-sm text-[#817B71] mt-2">
              User listing and supplier management API still needs to be implemented.
            </p>
          </div>
        </section>

        <!-- Audit -->
        <section v-else-if="activeSection === 'audit'">
          <div class="mb-6">
            <h1 class="text-2xl font-bold">Audit logs</h1>
            <p class="text-sm text-[#817B71] mt-2">
              Track administrative activity across the platform.
            </p>
          </div>
          <div class="bg-white border border-[#EAE6DE] rounded-xl p-6">
            <History class="w-6 h-6 text-[#E74B0C] mb-4" />
            <h3 class="font-semibold">Office activity history</h3>
            <p class="text-sm text-[#817B71] mt-2">
              Global audit log listing and filtering still needs its own API.
            </p>
            <p class="text-xs text-[#817B71] mt-3">
              The overview currently displays the total number of existing activity log entries.
            </p>
          </div>
        </section>

        <!-- Administrators -->
        <section v-else-if="activeSection === 'admins'">
          <div class="mb-6">
            <h1 class="text-2xl font-bold">Office administrators</h1>
            <p class="text-sm text-[#817B71] mt-2">
              Manage the global Super Admin accounts.
            </p>
          </div>
          <div class="bg-white border border-[#EAE6DE] rounded-xl p-6">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-full bg-[#FCE4D8] flex items-center justify-center text-[#C9430C] font-bold">
                {{ initials }}
              </div>
              <div>
                <p class="font-semibold text-sm">{{ displayName }}</p>
                <p class="text-xs text-[#817B71]">{{ displayEmail }}</p>
              </div>
              <span class="ml-auto text-xs bg-[#EDF6ED] text-[#527B55] px-3 py-1.5 rounded-full">
                Super Admin
              </span>
            </div>
            <p class="text-sm text-[#817B71] mt-5">
              Administrator listing and role management still needs a secure backend API.
            </p>
          </div>
        </section>
      </div>
    </main>
  </div>
  <AddPersonDialog
  v-model:open="isAddPersonDialogOpen"
  :tree-id="selectedTreeForPeople?.id"
/>
</template>


<script setup lang="ts">
import {
  computed,
  onMounted,
  onUnmounted,
  ref,
  watch
} from "vue";

import AddFamilyTreeModal from "~/components/AddFamilyTreeModal.vue";
import AddPersonDialog from "~/components/Dialogs/AddPersonDialog.vue";

import {
  LayoutDashboard,
  FileUp,
  GitBranch,
  Users,
  History,
  ShieldCheck
} from "lucide-vue-next";

import {
  definePageMeta,
  useRouter,
  useState
} from "#imports";

definePageMeta({
  layout: false
});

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

const apiBase = "https://localhost:44329";

const router = useRouter();
const authUser = useState<any>("auth-user", () => null);

// =====================================================
// GENERAL DASHBOARD STATE
// =====================================================

const activeSection = ref("overview");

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
const previewUrl = ref("");
const previewError = ref("");
const isPreviewLoading = ref(false);

// =====================================================
// USER DETAILS
// =====================================================

const displayName = computed(() => {
  const first = authUser.value?.firstName ?? "";
  const last = authUser.value?.lastName ?? "";

  return `${first} ${last}`.trim() || "Office Administrator";
});

const displayEmail = computed(
  () => authUser.value?.email || "Office account"
);

const initials = computed(() => {
  const first = authUser.value?.firstName?.[0] ?? "F";
  const last = authUser.value?.lastName?.[0] ?? "I";

  return `${first}${last}`.toUpperCase();
});

// =====================================================
// NAVIGATION
// =====================================================

const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "documents", label: "Document Management", icon: FileUp },
  { id: "trees", label: "Family Trees", icon: GitBranch },
  { id: "users", label: "Users & Tree Owners", icon: Users },
  { id: "audit", label: "Audit Logs", icon: History },
  { id: "admins", label: "Office Administrators", icon: ShieldCheck }
];

const quickActions = [
  {
    id: "documents",
    label: "Document Management",
    description: "Receive and process family tree documents.",
    icon: FileUp
  },
  {
    id: "trees",
    label: "Family Tree Management",
    description: "View and manage all platform trees.",
    icon: GitBranch
  },
  {
    id: "users",
    label: "Users and Tree Owners",
    description: "Manage suppliers and registered users.",
    icon: Users
  },
  {
    id: "audit",
    label: "Audit Logs",
    description: "Review office actions and activity.",
    icon: History
  }
];

// =====================================================
// DASHBOARD COMPUTED VALUES
// =====================================================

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

const activeTitle = computed(() => {
  return navigation.find(
    item => item.id === activeSection.value
  )?.label ?? "Office Administration";
});

// =====================================================
// GENERAL HELPERS
// =====================================================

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
        baseURL: apiBase,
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
        baseURL: apiBase,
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
        baseURL: apiBase,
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
        baseURL: apiBase,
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

  try {
    const response = await fetch(
      `${apiBase}/api/office-admin/documents/${document.id}/preview`,
      {
        method: "GET",
        credentials: "include"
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

    previewUrl.value = URL.createObjectURL(blob);

  } catch (error: any) {
    previewError.value =
      error?.message || "Unable to preview this document.";
  } finally {
    isPreviewLoading.value = false;
  }
}

function closeDocumentPreview() {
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
      `${apiBase}/api/office-admin/documents/${document.id}/download`,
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
        baseURL: apiBase,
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
        baseURL: apiBase,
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

async function deleteOfficeDocument(
  document: OfficeDocument
) {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${document.title}"?`
  );

  if (!confirmed) return;

  isDeletingDocument.value = true;
  documentsError.value = "";

  try {
    await $fetch(
      `/api/office-admin/documents/${document.id}`,
      {
        baseURL: apiBase,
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

function goToDashboard() {
  router.push("/dashboard");
}

// =====================================================
// SEARCH WATCHERS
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

onMounted(async () => {
  await Promise.all([
    loadOverview(),
    loadTrees(),
    loadDocuments()
  ]);
});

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
