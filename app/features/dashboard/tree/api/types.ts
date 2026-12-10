import type { BirthDateDisplay, VisibleBirthDate } from '~/utils/birthDate'
import type { ResidenceValue } from '~/utils/residenceSearch'

export type TreeMode = 'linked' | 'tree' | 'earth'
export type ExplorerView = 'linked' | 'atlas' | 'register'
export type ExplorerTheme = 'familyid' | 'heritage'
export type ResidenceKind = 'current' | 'historical'
export type RelationshipBond = 'blood' | 'adopted' | 'maternal-name' | 'undisclosed'
export type RelativeType = 'Parent' | 'Mother' | 'Father' | 'Child' | 'Son' | 'Daughter'
  | 'Sibling' | 'Brother' | 'Sister' | 'Partner' | 'Spouse' | 'Husband' | 'Wife'

export interface RelativeTarget {
  id: string
  name: string
  gender?: string | null
  totemKey?: string | null
  profileImageUrl?: string | null
  motherId?: string | null
  fatherId?: string | null
  partnerIds?: string[]
}

export interface TreeLocation {
  id?: string
  city?: string | null
  country?: string | null
  countryCode?: string | null
  placeId?: number | null
  region?: string | null
  latitude?: number | null
  longitude?: number | null
  type: 1 | 2 | 'Current' | 'Historical' | ResidenceKind
}

export type PersonNodeType = VisibleBirthDate & {
    name: string
    surname: string
    yearOfBirth: string
    yearOfDeath: string | null
    isSelf?: boolean
    gender?: string | null
    relationLabel?: string | null
    lineageSide?: string | null
    generation?: number
    parentIds?: string[]
    motherId?: string | null
    fatherId?: string | null
    spouseId?: string | null
    profileImageUrl?: string | null
    totemKey?: string | null
    locations?: TreeLocation[]
}

export type TreenNodeType = {
    id: string
    type: string
    position: { x: number; y: number }
    data: PersonNodeType
}

export type TreeEdgeType = {
    id: string
    source: string
    target: string
    sourceHandle?: string | null
    relationType?: string | null
    relationshipId?: string | null
    bond?: RelationshipBond | null
}

export type TreeResponse = {
    treeId?: string
    treeName?: string
    viewerId?: string | null
    role?: string | null
    permissions?: TreePermissions
    nodes: TreenNodeType[]
    edges: TreeEdgeType[]
}

export interface TreePermissions {
  canViewProfiles: boolean
  canEditOfficialRecords: boolean
  canSubmitChanges: boolean
}

export interface ExplorerPlace {
  id: string
  name: string
  city: string
  country: string
  countryCode: string
  region?: string | null
  coordinates: { lat: number; lon: number } | null
  approximate?: boolean
}

export interface ExplorerPerson extends VisibleBirthDate {
  id: string
  firstName: string
  lastName: string
  birthYear: number | null
  deathYear: number | null
  generation: number
  branch: string
  parentIds: string[]
  motherId?: string | null
  fatherId?: string | null
  partnerIds: string[]
  siblingIds: string[]
  gender?: string | null
  residences: { id: string; placeId: string; kind: ResidenceKind }[]
  profileImageUrl?: string | null
  totemKey?: string | null
  relationLabel?: string | null
}

export interface ExplorerArchive {
  treeId: string | null
  role?: string | null
  permissions: TreePermissions | undefined
  partnerRelationshipIds: Record<string, string>
  relationshipBonds: Record<string, RelationshipBond>
  name: string
  viewerId: string | null
  people: ExplorerPerson[]
  places: ExplorerPlace[]
  illustrative: boolean
}
export interface DashboardSummary {
  user: { id: string; firstName: string; lastName: string; email: string }
  tree: {
    id: string
    name: string
    createdAt: string
    memberCount: number
    generationsCount: number
    role?: string | null
  } | null
  stats: { inYourTree: number; memoriesCount: number; pendingInvites: number }
}

export interface CreatePersonPayload {
  treeId?: string
  firstName: string
  lastName: string
  email?: string
  relationType?: string
  targetPersonId?: string | null
  parentId?: string | null
  birthDate?: string | null
  birthYear?: number | null
  birthDateDisplay?: BirthDateDisplay | null
  isLiving?: boolean
  race?: string | null
  isRoyalLineage?: boolean | null
  currentResidence?: ResidenceValue | null
  historicalResidence?: ResidenceValue | null
  bond?: RelationshipBond | null
  inheritTotem?: boolean
  gender?: 'Male' | 'Female' | 'Other'
  totem?: string
  totemKey?: string
  lineageSide?: string
  relationKey?: string
  languageCode?: string
}

export interface AddPersonResponse {
  id: string
  firstName: string
  lastName: string
  message: string
}
export interface PersonListItem extends VisibleBirthDate {
  id: string
  firstName: string
  lastName: string
  gender: string | null
  birthYear: number | null
  deathYear: number | null
  isLiving: boolean
  isSelf: boolean
  profileImageUrl?: string | null
  totemKey?: string | null
  generation: number
  relationLabel: string | null
}

export interface PersonDetail extends VisibleBirthDate {
  id: string
  firstName: string
  lastName: string
  gender: string | null
  recordedBirthDate?: string | null
  relationKey?: string | null
  lineageSide?: string | null
  totemKey?: string | null
  race?: string | null
  isRoyalLineage?: boolean | null
  additionalName?: string | null
  birthPlace?: string | null
  deathDate: string | null
  isLiving: boolean
  biography: string | null
  isSelf: boolean
  generation: number
  createdAt: string
  relationLabel: string | null
  locations: TreeLocation[]
}

export interface CreateRelationshipPayload {
  person1Id: string
  person2Id: string
  relationshipType: string | null
  lineageSide: string
  languageCode: string
  customTerm: string | null
  anniversaryDate: string | null
  bond?: RelationshipBond | null
}

export interface UpdatePersonPayload {
  firstName: string
  lastName: string
  gender?: 'Male' | 'Female' | 'Other' | null
  birthDate?: string | null
  deathDate?: string | null
  isLiving: boolean
  birthDateDisplay?: BirthDateDisplay | null
  biography?: string | null
  totemKey?: string | null
  birthYear?: number | null
  race?: string | null
  isRoyalLineage?: boolean | null
  currentResidence?: ResidenceValue | null
  historicalResidence?: ResidenceValue | null
  currentCity?: string | null
  currentCountry?: string | null
  historicalCity?: string | null
  historicalCountry?: string | null
}
