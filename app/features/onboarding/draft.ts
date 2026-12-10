import type { ResidenceValue } from '~/utils/residenceSearch'

export interface FirstLeafDraft {
  firstName: string
  lastName: string
  additionalName: string
  birthYear: string
  birthplace: ResidenceValue | null
}

export function emptyLeaf(): FirstLeafDraft {
  return { firstName: '', lastName: '', additionalName: '', birthYear: '', birthplace: null }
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
    return draft?.email === email.trim().toLowerCase() && draft.expires > Date.now() ? draft.leaf : null
  } catch {
    return null
  }
}

export function clearLeafDraft() {
  try { sessionStorage.removeItem(draftKey) } catch { /* storage is optional */ }
}
