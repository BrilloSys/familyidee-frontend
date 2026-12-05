import { computed, ref } from 'vue'

export type LineageSideKey = 'Neutral' | 'Paternal' | 'Maternal'

export interface KinshipLanguage {
  languageCode: string
  languageName: string
}

export interface KinshipTermDto {
  id: string
  languageCode: string
  languageName: string
  relationKey: string
  side: LineageSideKey | 0 | 1 | 2
  vernacularName: string
  englishGloss: string
  culturalMeaning?: string | null
}

const STORAGE_KEY = 'family_idee_preferred_lang'

const selectedLanguageCode = ref<string>(
  (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || 'zu'
)
const languages = ref<KinshipLanguage[]>([
  { languageCode: 'zu', languageName: 'isiZulu' },
  { languageCode: 'sn', languageName: 'Shona' },
])
const terms = ref<KinshipTermDto[]>([])
const loading = ref(false)
const savingPreference = ref(false)

function normalizeSide(side: KinshipTermDto['side']): LineageSideKey {
  if (side === 1 || side === 'Paternal') return 'Paternal'
  if (side === 2 || side === 'Maternal') return 'Maternal'
  return 'Neutral'
}

export function useIndigenousLanguage() {
  const activeLanguage = computed(
    () =>
      languages.value.find(
        (l) => l.languageCode.toLowerCase() === selectedLanguageCode.value.toLowerCase()
      ) ?? { languageCode: selectedLanguageCode.value, languageName: selectedLanguageCode.value }
  )

  async function fetchLanguages(): Promise<void> {
    try {
      const data = await $fetch<KinshipLanguage[]>('/api/kinship/languages', {
        credentials: 'include',
      })
      if (Array.isArray(data) && data.length > 0) {
        languages.value = data
      }
    } catch {
      // Keep fallback list if offline or endpoint not yet reached
    }
  }

  async function fetchTerms(lang?: string): Promise<void> {
    loading.value = true
    try {
      const targetLang = (lang ?? selectedLanguageCode.value).trim()
      const data = await $fetch<KinshipTermDto[]>('/api/kinship/terms', {
        credentials: 'include',
        query: targetLang ? { lang: targetLang } : undefined,
      })
      if (Array.isArray(data)) {
        terms.value = data
      }
    } finally {
      loading.value = false
    }
  }

  async function selectLanguage(code: string, persist = true): Promise<void> {
    const normalized = code.trim().toLowerCase()
    if (!normalized) return

    selectedLanguageCode.value = normalized
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, normalized)
    }

    await fetchTerms(normalized)

    if (!persist) return

    savingPreference.value = true
    try {
      await $fetch('/api/kinship/preference', {
        method: 'PUT',
        credentials: 'include',
        body: { preferredLanguageCode: normalized },
      })
    } finally {
      savingPreference.value = false
    }
  }

  function findTerm(
    relationKey: string,
    side: LineageSideKey = 'Neutral',
    lang: string = selectedLanguageCode.value
  ): KinshipTermDto | null {
    const langLower = lang.toLowerCase()
    const keyLower = relationKey.toLowerCase()

    const matching = terms.value.filter(
      (t) =>
        t.languageCode.toLowerCase() === langLower &&
        t.relationKey.toLowerCase() === keyLower
    )

    return (
      matching.find((t) => normalizeSide(t.side) === side) ??
      matching.find((t) => normalizeSide(t.side) === 'Neutral') ??
      matching[0] ??
      null
    )
  }

  return {
    selectedLanguageCode,
    activeLanguage,
    languages,
    terms,
    loading,
    savingPreference,
    fetchLanguages,
    fetchTerms,
    selectLanguage,
    findTerm,
  }
}