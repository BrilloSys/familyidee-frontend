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

interface LanguagePreference {
  preferredLanguageCode: string
}

function normalizeSide(side: KinshipTermDto['side']): LineageSideKey {
  if (side === 1 || side === 'Paternal') return 'Paternal'
  if (side === 2 || side === 'Maternal') return 'Maternal'
  return 'Neutral'
}

export function useIndigenousLanguage() {
  const selectedLanguageCode = useState('kinship-language', () => 'en')
  const languages = useState<KinshipLanguage[]>('kinship-languages', () => [])
  const terms = useState<KinshipTermDto[]>('kinship-terms', () => [])

  async function loadTerms(code: string) {
    const result = await $fetch<KinshipTermDto[]>('/api/kinship/terms', { query: { lang: code } })
    if (selectedLanguageCode.value === code) terms.value = result
  }

  async function loadLanguage() {
    const [available, preference] = await Promise.all([
      $fetch<KinshipLanguage[]>('/api/kinship/languages'),
      $fetch<LanguagePreference>('/api/kinship/preference'),
    ])
    languages.value = available
    selectedLanguageCode.value = preference.preferredLanguageCode
    await loadTerms(preference.preferredLanguageCode)
  }

  async function selectLanguage(code: string) {
    const preference = await $fetch<LanguagePreference>('/api/kinship/preference', {
      method: 'PUT',
      body: { preferredLanguageCode: code },
    })
    selectedLanguageCode.value = preference.preferredLanguageCode
  }

  function findTerm(relationKey: string, side: LineageSideKey = 'Neutral'): KinshipTermDto | null {
    const key = relationKey.trim().toLowerCase()
    const matching = terms.value.filter(term =>
      term.languageCode === selectedLanguageCode.value && term.relationKey.toLowerCase() === key,
    )
    return matching.find(term => normalizeSide(term.side) === side)
      ?? matching.find(term => normalizeSide(term.side) === 'Neutral')
      ?? null
  }

  return { selectedLanguageCode, languages, loadLanguage, loadTerms, selectLanguage, findTerm }
}
