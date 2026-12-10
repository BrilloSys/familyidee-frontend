import type { ResidenceValue } from '~/utils/residenceSearch'

import { emptyBirthDate, type BirthDateDraft } from '~/utils/birthDate'

export interface FirstLeafDraft extends BirthDateDraft {
  firstName: string
  lastName: string
  additionalName: string
  birthplace: ResidenceValue | null
}

export function emptyLeaf(): FirstLeafDraft {
  return { ...emptyBirthDate(), firstName: '', lastName: '', additionalName: '', birthplace: null }
}

const draftKey = 'familyidee-first-leaf'

export function saveLeafDraft(email: string, leaf: FirstLeafDraft) {
  try {
    sessionStorage.setItem(draftKey, JSON.stringify({ email: email.trim().toLowerCase(), leaf, expires: Date.now() + 3600000 }))
  } catch {
    // The server can still prefill the verified account’s names.
  }
}

export function readLeafDraft(email: string): FirstLeafDraft | null {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey) ?? 'null')
    return draft?.email === email.trim().toLowerCase() && draft.expires > Date.now() ? { ...emptyLeaf(), ...draft.leaf } : null
  } catch {
    return null
  }
}

export function clearLeafDraft() {
  try { sessionStorage.removeItem(draftKey) } catch { /* storage is optional */ }
}
