export const connectionRoles = [
  { value: 'parent', label: 'Parent' },
  { value: 'biological-parent', label: 'Biological parent' },
  { value: 'adoptive-parent', label: 'Adoptive parent' },
  { value: 'legal-parent', label: 'Recorded legal parent' },
  { value: 'partner', label: 'Partner' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'step-parent', label: 'Step-parent' },
  { value: 'step-sibling', label: 'Step-sibling' },
  { value: 'caregiver', label: 'Caregiver' },
  { value: 'foster-carer', label: 'Foster carer' },
  { value: 'guardian', label: 'Guardian' },
  { value: 'kafalah', label: 'Kafalah' },
  { value: 'intended-parent', label: 'Intended parent' },
  { value: 'genetic-parent', label: 'Genetic parent' },
  { value: 'gestational', label: 'Gestational role' },
  { value: 'donor', label: 'Genetic donor' },
  { value: 'godparent', label: 'Godparent' },
  { value: 'chosen-family', label: 'Chosen family' },
  { value: 'family-friend', label: 'Family friend' },
  { value: 'cultural', label: 'Cultural relationship' },
  { value: 'address-term', label: 'Term of address' },
] as const

export type ConnectionRole = typeof connectionRoles[number]['value']
export type ConnectionLayer = 'family' | 'origins' | 'legal' | 'care' | 'cultural' | 'research' | 'private'
export const connectionLayers = [
  { value: 'family', label: 'Family' },
  { value: 'legal', label: 'Legal and adoptive' },
  { value: 'care', label: 'Care network' },
  { value: 'cultural', label: 'Cultural and social' },
  { value: 'origins', label: 'Origins' },
  { value: 'research', label: 'Research' },
  { value: 'private', label: 'Private records' },
] as const satisfies ReadonlyArray<{ value: ConnectionLayer, label: string }>

export const evidenceLabels = {
  reported: 'Reported by family', supported: 'Supported by evidence', unknown: 'Evidence unknown', disputed: 'Disputed',
} as const
export const visibilityLabels = {
  family: 'Permitted family members', private: 'Only me', research: 'Only me, in Research',
} as const

export interface ConnectionFields {
  role: ConnectionRole
  evidence: keyof typeof evidenceLabels
  visibility: keyof typeof visibilityLabels
  side: 'neutral' | 'maternal' | 'paternal'
  term?: string | null
  languageCode?: string | null
  context?: string | null
  jurisdiction?: string | null
  source?: string | null
  startsOn?: string | null
  endsOn?: string | null
  partnershipType?: 'partner' | 'married' | 'civil' | 'customary' | 'religious' | 'unspecified' | null
  status?: 'active' | 'ended' | 'separated' | 'divorced' | 'widowed' | 'unspecified' | null
  recognition?: string | null
  events?: { label: string, date?: string | null }[] | null
}

export interface SharedParentSupport {
  personId: string
  fromConnectionIds: string[]
  toConnectionIds: string[]
}

export interface ConnectionRecord {
  id: string
  fromPersonId: string
  toPersonId: string
  fields: ConnectionFields
  revision?: string | null
  canEdit: boolean
  isLegacy: boolean
  label: string
  layer: ConnectionLayer
  isParentage: boolean
  recordedAt?: string | null
  legacyBond?: string | null
  sharedParents?: SharedParentSupport[] | null
}

export const NEW_PERSON = '00000000-0000-0000-0000-000000000000'
export interface ConnectionChange {
  newPerson?: { firstName: string, lastName: string, birthYear?: number, birthDate?: string, birthDateDisplay?: string, isLiving: boolean, isPrivate: boolean }
  connections: {
    fromPersonId: string
    toPersonId?: string | null
    fields: ConnectionFields
    connectionId?: string
    expectedRevision?: string | null
  }[]
  startingSiblingId?: string
  sharedParentIds?: string[]
  deleteConnectionId?: string
  deleteExpectedRevision?: string | null
  previewToken?: string
}
export interface ConnectionPlan {
  personId?: string | null
  newPersonName?: string | null
  privatePerson?: boolean
  add: ConnectionRecord[]
  update: ConnectionRecord[]
  remove: ConnectionRecord[]
  token: string
}

export function privateLayer(layer: ConnectionLayer) {
  return layer === 'origins' || layer === 'research' || layer === 'private'
}

export function privateRole(role: ConnectionRole) {
  return role === 'genetic-parent' || role === 'donor' || role === 'gestational'
}

export function displayedInLayer(connection: ConnectionRecord, layer: ConnectionLayer) {
  const visibility = connection.fields.visibility
  switch (layer) {
    case 'family': return visibility === 'family'
    case 'research': return connection.layer === 'research'
    case 'private': return visibility === 'private'
    default: return connection.layer === layer
  }
}

export function activeOn(fields: Pick<ConnectionFields, 'startsOn' | 'endsOn' | 'status'>, date?: string) {
  const day = date || new Date().toISOString().slice(0, 10)
  const start = fields.startsOn?.replace(/^~/, '').padEnd(10, '-01').slice(0, 10)
  const finish = fields.endsOn?.replace(/^~/, '')
  const latest = finish && (finish.length === 4 ? finish + '-12-31' : finish.length === 7 ? finish + '-31' : finish)
  return (!start || start <= day) && (!latest || latest >= day) &&
    (fields.status !== 'ended' || Boolean(date && latest))
}

export function connectionTitle(connection: ConnectionRecord, preferTerms = true) {
  const status = connection.fields.status
  const details = [preferTerms ? connection.fields.term : null, status && status !== 'active' && status !== 'unspecified' ? status : null]
  return [connection.label, ...details.filter(Boolean)].join(' · ')
}

export function isSibling(record?: ConnectionRecord) {
  return record?.fields.role === 'sibling' || record?.fields.role === 'step-sibling'
}

function supportsSibling(sibling: ConnectionRecord, parent: ConnectionRecord) {
  if (sibling.legacyBond === 'blood')
    return parent.fields.role === 'biological-parent' || parent.fields.role === 'genetic-parent'
  if (sibling.legacyBond === 'adopted') return parent.fields.role === 'adoptive-parent'
  return true
}

export function sharedSiblingParents(sibling: ConnectionRecord, visible: ConnectionRecord[], day?: string): SharedParentSupport[] {
  if (sibling.fields.role !== 'sibling' || sibling.layer === 'research' || sibling.fields.evidence === 'disputed' ||
    !sibling.fromPersonId || !sibling.toPersonId || sibling.fromPersonId === NEW_PERSON ||
    sibling.toPersonId === NEW_PERSON || sibling.fromPersonId === sibling.toPersonId) return []

  const parents = visible.filter(parent => parent.fromPersonId && parent.fromPersonId !== NEW_PERSON && parent.fromPersonId !== parent.toPersonId &&
    parent.isParentage && parent.layer !== 'research' && parent.fields.evidence !== 'disputed' &&
    parent.fields.evidence !== 'unknown' && activeOn(parent.fields, day) && supportsSibling(sibling, parent))
  const from = parents.filter(record => record.toPersonId === sibling.fromPersonId)
  const to = parents.filter(record => record.toPersonId === sibling.toPersonId)
  const allowed = sibling.sharedParents && new Map(sibling.sharedParents.map(parent => [parent.personId, parent]))
  return [...new Set(from.map(record => record.fromPersonId))].sort().flatMap(id => {
    const candidate = allowed?.get(id)
    if (allowed && !candidate) return []
    const fromIds = from.filter(record => record.fromPersonId === id && (!candidate || candidate.fromConnectionIds.includes(record.id))).map(record => record.id)
    const toIds = to.filter(record => record.fromPersonId === id && (!candidate || candidate.toConnectionIds.includes(record.id))).map(record => record.id)
    return fromIds.length && toIds.length ? [{
      personId: id, fromConnectionIds: [...new Set(fromIds)].sort(), toConnectionIds: [...new Set(toIds)].sort(),
    }] : []
  })
}

export function siblingBasis(first: string, second: string, parents: ConnectionRecord[], day?: string) {
  const of = (person: string) => parents.filter(record => record.isParentage && record.fromPersonId &&
    record.toPersonId === person && record.fromPersonId !== person &&
    record.layer !== 'research' && activeOn(record.fields, day))
  const left = of(first)
  const right = of(second)
  const shared = left.some(record => right.some(other => other.fromPersonId === record.fromPersonId))
  if (!shared) return null

  const biologicalParents = (records: ConnectionRecord[]) => new Set(records
    .filter(record => record.fields.role === 'biological-parent' && record.fields.evidence === 'supported')
    .map(record => record.fromPersonId))
  const leftBiological = biologicalParents(left)
  const rightBiological = biologicalParents(right)
  if (leftBiological.size === 2 && rightBiological.size === 2) {
    const intersection = [...leftBiological].filter(id => rightBiological.has(id)).length
    if (intersection === 2) return 'Biological full siblings'
    if (intersection === 1) return 'Biological half-siblings'
  }
  return 'Shared parent recorded'
}
