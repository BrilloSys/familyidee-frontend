<template>
  <div class="min-h-screen w-full overflow-x-hidden bg-[#FBF6EE] px-4 py-6 sm:px-6 lg:px-8">
    <div class="mx-auto w-full max-w-[1440px]">
      <!-- Header -->
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="min-w-0">
          <bread-crumb />
          <h1
            class="mt-1 font-bold text-[#1F1A14] text-2xl 2xl:text-3xl leading-[1.15] tracking-[-0.025em]"
          >
            Help &amp; Support
          </h1>
          <p class="mt-1 text-sm sm:text-base font-thin text-[#535862]/70">
            Guides, answers, and direct help for managing your family tree
          </p>
        </div>

        <a
          href="#contact-support"
          class="self-start sm:self-center inline-flex items-center gap-x-2 rounded-3xl bg-[#B8431A] hover:bg-[#9E3714] px-4 py-2.5 text-xs sm:text-sm font-medium text-white whitespace-nowrap transition-colors"
        >
          <LifeBuoy :size="16" />
          <span>Contact Support</span>
        </a>
      </div>

      <!-- Quick Topic Cards -->
      <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <button
          v-for="topic in helpTopics"
          :key="topic.id"
          type="button"
          @click="selectTopic(topic.id)"
          :class="[
            'text-left border rounded bg-[#FFFCF6] p-4 sm:p-5 transition-all cursor-pointer shadow-[0_1px_0_rgba(120,90,40,0.06),0_2px_6px_rgba(120,90,40,0.08)] flex flex-col justify-between',
            selectedCategory === topic.id
              ? 'border-[#B8431A] ring-1 ring-[#B8431A]/30 bg-white'
              : 'border-[#E2D7BD] hover:bg-white'
          ]"
        >
          <div>
            <div
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#F4EBD5] text-[#5A2308] mb-3"
            >
              <component :is="topic.icon" :size="18" />
            </div>
            <h2 class="font-bold text-[#5A2308] text-base tracking-[-0.01em]">
              {{ topic.title }}
            </h2>
            <p class="mt-1.5 text-xs text-[#6B5D43] leading-relaxed">
              {{ topic.description }}
            </p>
          </div>

          <p class="mt-4 text-xs font-semibold text-[#B8431A]">
            {{ topic.articleCount }} {{ topic.articleCount === 1 ? 'guide' : 'guides' }} &rarr;
          </p>
        </button>
      </div>

      <!-- Main Content: FAQs (2/3) + Direct Support & Resources (1/3) -->
      <div class="mt-6 flex flex-col lg:flex-row items-stretch justify-between gap-5">
        <!-- FAQ Section -->
        <div
          class="w-full lg:w-2/3 bg-[#FFFCF6] border border-[#E2D7BD] rounded shadow-xs flex flex-col"
        >
          <div class="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
                Frequently Asked Questions
              </h2>
              <p class="text-xs text-[#6B5D43] mt-0.5">
                Filter by topic or search common questions
              </p>
            </div>

            <div class="w-full sm:w-64">
              <UInput
                v-model="faqSearch"
                icon="i-lucide-search"
                size="sm"
                variant="outline"
                placeholder="Search help articles..."
                :ui="{
                  base: 'bg-[#FBF6EE] text-[#1F1A14] border-[#E2D7BD] w-full'
                }"
              />
            </div>
          </div>

          <!-- Category Filter Pills -->
          <div class="px-4 sm:px-5 pb-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              @click="selectedCategory = 'all'"
              :style="
                selectedCategory === 'all'
                  ? { backgroundColor: '#5A2308', color: '#FFFFFF', borderColor: '#5A2308' }
                  : { backgroundColor: '#FBF6EE', color: '#6B5D43', borderColor: '#E2D7BD' }
              "
              class="rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer"
            >
              All Topics
            </button>

            <button
              v-for="topic in helpTopics"
              :key="topic.id"
              type="button"
              @click="selectedCategory = topic.id"
              :style="
                selectedCategory === topic.id
                  ? { backgroundColor: '#5A2308', color: '#FFFFFF', borderColor: '#5A2308' }
                  : { backgroundColor: '#FBF6EE', color: '#6B5D43', borderColor: '#E2D7BD' }
              "
              class="rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer"
            >
              {{ topic.title }}
            </button>
          </div>

          <USeparator color="neutral" />

          <!-- FAQ Accordion List -->
          <div v-if="filteredFaqs.length" class="divide-y divide-[#E2D7BD]/70">
            <div
              v-for="faq in filteredFaqs"
              :key="faq.id"
              class="p-4 sm:px-5 sm:py-4 transition-colors hover:bg-[#FBF6EE]/60"
            >
              <button
                type="button"
                class="w-full flex items-start justify-between gap-3 text-left cursor-pointer"
                :aria-expanded="openFaqId === faq.id"
                @click="toggleFaq(faq.id)"
              >
                <span class="font-semibold text-sm sm:text-[15px] text-[#1F1A14]">
                  {{ faq.question }}
                </span>
                <ChevronDown
                  :size="18"
                  :class="[
                    'shrink-0 text-[#6B5D43] mt-0.5 transition-transform duration-200',
                    openFaqId === faq.id ? 'rotate-180 text-[#B8431A]' : ''
                  ]"
                />
              </button>

              <div
                v-if="openFaqId === faq.id"
                class="mt-2.5 text-xs sm:text-sm text-[#6B5D43] leading-relaxed space-y-2"
              >
                <p>{{ faq.answer }}</p>
                <NuxtLink
                  v-if="faq.actionTo"
                  :to="faq.actionTo"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-[#B8431A] hover:underline"
                >
                  {{ faq.actionLabel }} &rarr;
                </NuxtLink>
              </div>
            </div>
          </div>

          <div v-else class="p-6 text-center">
            <p class="text-sm font-semibold text-[#1F1A14]">
              No matching articles found
            </p>
            <p class="text-xs text-[#6B5D43] mt-1">
              Try clearing your search filter or send us a message below.
            </p>
            <UButton
              size="xs"
              variant="outline"
              class="mt-3 rounded-3xl border-[#C8B98F] bg-[#FBF6EE] text-[#1F1A14]"
              @click="resetFilters"
            >
              Reset Filters
            </UButton>
          </div>
        </div>

        <!-- Right Column: Direct Channels + Useful Shortcuts -->
        <div class="w-full lg:w-1/3 flex flex-col gap-5">
          <!-- Direct Contact Channels -->
          <div
            class="bg-[#FFFCF6] border border-[#E2D7BD] rounded p-4 sm:p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <p class="font-mono text-xs font-semibold tracking-[0.16em] text-[#B8431A] mb-1.5">
                DIRECT ASSISTANCE
              </p>
              <h2 class="font-bold text-[#5A2308] text-lg tracking-[-0.01em]">
                Need a hand with your tree?
              </h2>
              <p class="text-xs sm:text-sm text-[#6B5D43] mt-2 leading-relaxed">
                Our support team helps with GEDCOM imports, merging duplicate relatives, and family council permissions.
              </p>

              <div class="mt-4 space-y-3">
                <div
                  class="flex items-start gap-3 rounded-lg border border-[#E2D7BD] bg-[#FBF6EE] p-3.5"
                >
                  <Mail :size="18" class="text-[#5A2308] shrink-0 mt-0.5" />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-[#1F1A14]">Email Support</p>
                    <a
                      href="mailto:support@familyidee.com"
                      class="text-xs text-[#B8431A] hover:underline break-all"
                    >
                      support@familyidee.com
                    </a>
                    <p class="text-[11px] text-[#9B8B6A] mt-0.5">
                      Typical reply within 1 business day
                    </p>
                  </div>
                </div>

                <div
                  class="flex items-start gap-3 rounded-lg border border-[#E2D7BD] bg-[#FBF6EE] p-3.5"
                >
                  <Clock :size="18" class="text-[#5A2308] shrink-0 mt-0.5" />
                  <div class="min-w-0">
                    <p class="text-xs font-semibold text-[#1F1A14]">Support Hours</p>
                    <p class="text-xs text-[#6B5D43]">
                      Monday – Friday, 08:00 – 17:00 SAST
                    </p>
                    <div class="mt-1.5 inline-flex items-center gap-1.5">
                      <span class="h-2 w-2 rounded-full bg-success" />
                      <span class="text-[11px] font-medium text-success">
                        All systems operational
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Quick Shortcuts Card -->
          <div
            class="bg-[#FFFCF6] border border-[#E2D7BD] rounded p-4 sm:p-5 shadow-xs"
          >
            <h3 class="font-bold text-[#5A2308] text-base tracking-[-0.01em]">
              Quick Shortcuts
            </h3>
            <p class="text-xs text-[#6B5D43] mt-0.5">
              Jump straight to common management tools
            </p>

            <div class="mt-3.5 space-y-2.5">
              <NuxtLink
                to="/invites"
                class="flex items-center justify-between rounded-md border border-[#E2D7BD] bg-[#FBF6EE] px-3.5 py-2.5 text-xs font-semibold text-[#1F1A14] hover:bg-white transition-colors"
              >
                <span>Manage Pending Invites &amp; Approvals</span>
                <span class="text-[#B8431A]">&rarr;</span>
              </NuxtLink>

              <NuxtLink
                to="/change-requests"
                class="flex items-center justify-between rounded-md border border-[#E2D7BD] bg-[#FBF6EE] px-3.5 py-2.5 text-xs font-semibold text-[#1F1A14] hover:bg-white transition-colors"
              >
                <span>Review Family Change Requests</span>
                <span class="text-[#B8431A]">&rarr;</span>
              </NuxtLink>

              <NuxtLink
                to="/settings"
                class="flex items-center justify-between rounded-md border border-[#E2D7BD] bg-[#FBF6EE] px-3.5 py-2.5 text-xs font-semibold text-[#1F1A14] hover:bg-white transition-colors"
              >
                <span>Account, Privacy &amp; Storage Settings</span>
                <span class="text-[#B8431A]">&rarr;</span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <!-- Contact Support Ticket Form -->
      <div
        id="contact-support"
        class="mt-6 bg-[#FFFCF6] border border-[#E2D7BD] rounded p-4 sm:p-6 shadow-xs"
      >
        <div class="max-w-3xl">
          <p class="font-mono text-xs font-semibold tracking-[0.16em] text-[#B8431A] mb-1">
            SEND A REQUEST
          </p>
          <h2 class="font-bold text-[#5A2308] text-lg sm:text-xl tracking-[-0.01em]">
            Submit a Support Ticket
          </h2>
          <p class="text-xs sm:text-sm text-[#6B5D43] mt-1">
            Describe what you need help with and we will respond to
            <span class="font-semibold text-[#1F1A14]">{{ userEmail || 'your account email' }}</span>.
          </p>

          <form class="mt-5 space-y-4" @submit.prevent="submitTicket">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block text-xs font-semibold text-[#1F1A14] mb-1.5">
                  Topic
                </label>
                <select
                  v-model="ticket.category"
                  class="w-full h-10 rounded-md border border-[#E2D7BD] bg-[#FBF6EE] px-3 text-sm text-[#1F1A14] focus:outline-none focus:border-[#B8431A]"
                >
                  <option v-for="option in supportCategories" :key="option.value" :value="option.value">{{ option.label }}</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-semibold text-[#1F1A14] mb-1.5">
                  Subject
                </label>
                <input
                  v-model="ticket.subject"
                  maxlength="180"
                  type="text"
                  required
                  placeholder="e.g., Trouble linking an invited relative"
                  class="w-full h-10 rounded-md border border-[#E2D7BD] bg-[#FBF6EE] px-3 text-sm text-[#1F1A14] placeholder:text-[#9B8B6A] focus:outline-none focus:border-[#B8431A]"
                />
              </div>
            </div>

            <div>
              <label class="block text-xs font-semibold text-[#1F1A14] mb-1.5">
                Message
              </label>
              <textarea
                v-model="ticket.message"
                rows="4"
                maxlength="4000"
                required
                placeholder="Include names, steps you tried, or any error messages you saw..."
                class="w-full rounded-md border border-[#E2D7BD] bg-[#FBF6EE] p-3 text-sm text-[#1F1A14] placeholder:text-[#9B8B6A] focus:outline-none focus:border-[#B8431A]"
              />
            </div>

            <div
              v-if="ticketSubmitted"
              class="rounded-lg border border-[var(--portal-border)] bg-[var(--portal-active)] px-4 py-3 text-xs sm:text-sm"
              role="status"
            >
              {{ ticketSubmitted }}
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p class="text-xs text-[#9B8B6A]">
                Active Tree:
                <span class="font-medium text-[#6B5D43]">
                  {{ summary?.tree?.name ?? 'Your Family Tree' }}
                </span>
              </p>

              <button
                type="submit"
                :disabled="isSubmitting"
                class="inline-flex items-center gap-x-2 rounded-3xl bg-[#B8431A] hover:bg-[#9E3714] disabled:opacity-60 px-5 py-2.5 text-sm font-medium text-white cursor-pointer transition-colors"
              >
                <Send :size="15" />
                <span>{{ isSubmitting ? 'Sending...' : 'Send Message' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLookupOptions } from '~/composables/usePortalLookups'
const supportCategories = useLookupOptions('support-categories', [
  { value: 'tree-building', label: 'Building & Editing My Tree' },
  { value: 'invites-members', label: 'Invites, Roles & Council Approvals' },
  { value: 'gedcom-export', label: 'GEDCOM Import & Tree Export' },
  { value: 'memories-storage', label: 'Memories, Photos & Storage' },
  { value: 'account-billing', label: 'Account, Login & Privacy' },
  { value: 'bug-report', label: 'Report a Bug' },
])

import { ref, computed } from 'vue'
import {
  Network,
  Users2,
  FileSpreadsheet,
  ShieldCheck,
  ChevronDown,
  Mail,
  Clock,
  LifeBuoy,
  Send
} from 'lucide-vue-next'
import BreadCrumb from '~/components/Dashboard/BreadCrumb.vue'
import { useToast, useRuntimeConfig } from '#imports'
import { treeApiFactory } from '~/features/dashboard/tree/api'

const toast = useToast()
const config = useRuntimeConfig()
const apiBase = (config.public?.apiBase as string | undefined)?.replace(/\/$/, '') ?? ''

const { data: summary } = treeApiFactory.queries.useDashboardSummary()

const userEmail = computed(() => summary.value?.user?.email ?? '')

interface HelpTopic {
  id: string
  title: string
  description: string
  articleCount: number
  icon: any
}

interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
  actionLabel?: string
  actionTo?: string
}

const helpTopics: HelpTopic[] = [
  {
    id: 'tree',
    title: 'Building Your Tree',
    description: 'Add parents, spouses, children, dates, and life milestones.',
    articleCount: 2,
    icon: Network
  },
  {
    id: 'invites',
    title: 'Invites & Roles',
    description: 'Invite relatives by email or WhatsApp and approve new members.',
    articleCount: 2,
    icon: Users2
  },
  {
    id: 'gedcom',
    title: 'GEDCOM & Exports',
    description: 'Import existing genealogy files or export backups to share.',
    articleCount: 2,
    icon: FileSpreadsheet
  },
  {
    id: 'privacy',
    title: 'Privacy & Council',
    description: 'Control who can edit records and review proposed changes.',
    articleCount: 2,
    icon: ShieldCheck
  }
]

const faqs: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'tree',
    question: 'How do I add parents, siblings, or a spouse to someone on my tree?',
    answer:
      'Open My Tree or click "+ Add Person" on your dashboard, select the existing family member you want to connect to, and choose the relationship (Parent, Child, Spouse, or Sibling).',
    actionLabel: 'Open My Tree',
    actionTo: '/tree'
  },
  {
    id: 'faq-2',
    category: 'tree',
    question: 'How do birthdays and anniversaries show up in "Coming up"?',
    answer:
      'Any living family member on your tree with a birth date or marriage anniversary within the next 60 days automatically appears in the Coming up card on your dashboard.',
    actionLabel: 'View People',
    actionTo: '/people'
  },
  {
    id: 'faq-3',
    category: 'invites',
    question: 'How does the family invite and approval process work?',
    answer:
      'Send an invite via email or WhatsApp from the Invites page. Once your relative accepts the link, their request appears for your approval before they complete registration and join your existing tree.',
    actionLabel: 'Go to Invites',
    actionTo: '/invites'
  },
  {
    id: 'faq-4',
    category: 'invites',
    question: 'What is the difference between Editor, Contributor, and Storyteller roles?',
    answer:
      'Editors can add and update family members across the tree, Contributors can submit proposed updates and memories, and Storytellers focus on sharing stories, photos, and oral history.',
    actionLabel: 'Manage Member Roles',
    actionTo: '/invites'
  },
  {
    id: 'faq-5',
    category: 'gedcom',
    question: 'Can I import a family tree from another genealogy app?',
    answer:
      'Yes. Export a standard .ged (GEDCOM) file from your previous platform and use the Import GEDCOM button at the top of your dashboard or tree view to bring your records in.',
    actionLabel: 'Back to Dashboard',
    actionTo: '/dashboard'
  },
  {
    id: 'faq-6',
    category: 'gedcom',
    question: 'How do I export or share a copy of my family tree?',
    answer:
      'Click the Export button in the top-right header of your dashboard or tree page to generate a shareable snapshot or downloadable family tree export.',
    actionLabel: 'Open My Tree',
    actionTo: '/tree'
  },
  {
    id: 'faq-7',
    category: 'privacy',
    question: 'How do Change Requests protect family records?',
    answer:
      'When family members propose edits to sensitive records or historical details, those edits go to Change Requests so the tree owner or family council can review and approve them before they go live.',
    actionLabel: 'Review Change Requests',
    actionTo: '/change-requests'
  },
  {
    id: 'faq-8',
    category: 'privacy',
    question: 'Who can see living family members and private notes?',
    answer:
      'Only approved, active members of your family tree can view your private tree, memories, and activity feed. You can manage member access or revoke invites anytime.',
    actionLabel: 'Open Settings',
    actionTo: '/settings'
  }
]

const selectedCategory = ref<string>('all')
const faqSearch = ref<string>('')
const openFaqId = ref<string | null>('faq-1')

const filteredFaqs = computed(() => {
  const term = faqSearch.value.trim().toLowerCase()
  return faqs.filter((item) => {
    const matchesCategory =
      selectedCategory.value === 'all' || item.category === selectedCategory.value
    const matchesSearch =
      !term ||
      item.question.toLowerCase().includes(term) ||
      item.answer.toLowerCase().includes(term)
    return matchesCategory && matchesSearch
  })
})

function selectTopic(topicId: string) {
  selectedCategory.value = selectedCategory.value === topicId ? 'all' : topicId
}

function toggleFaq(id: string) {
  openFaqId.value = openFaqId.value === id ? null : id
}

function resetFilters() {
  selectedCategory.value = 'all'
  faqSearch.value = ''
}

const ticket = ref({
  category: 'tree-building',
  subject: '',
  message: ''
})

const isSubmitting = ref(false)
const ticketSubmitted = ref('')

async function submitTicket() {
  if (!ticket.value.subject.trim() || !ticket.value.message.trim()) return

  isSubmitting.value = true
  ticketSubmitted.value = ''

  try {
    const res = await fetch(`${apiBase}/api/support`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        category: ticket.value.category,
        subject: ticket.value.subject.trim(),
        message: ticket.value.message.trim(),
        treeId: summary.value?.tree?.id ?? null
      })
    })

    if (!res.ok) {
      throw new Error('Failed to send support request.')
    }

    ticket.value.subject = ''
    ticket.value.message = ''
    const isBug = ticket.value.category === 'bug-report'
    ticketSubmitted.value = isBug ? 'Your bug report was saved.' : 'Your support request has been received.'

    toast.add({
      title: isBug ? 'Bug report saved' : 'Support request sent',
      color: 'primary'
    })
  } catch {
    toast.add({
      title: 'Could not send message',
      description: 'Please try again or email support@familyidee.com directly.',
      color: 'error'
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>
