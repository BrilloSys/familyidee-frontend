import type { ConnectionRecord } from './connections'

import type { BirthDateDisplay, VisibleBirthDate } from '~/utils/birthDate'
import type { ResidenceValue } from '~/utils/residenceSearch'

// =====================================================
// GENERAL TYPES
// =====================================================

export type TreeMode = 'linked' | 'tree' | 'earth'
export type ExplorerView = 'linked' | 'atlas' | 'register'
export type ExplorerTheme = 'familyid' | 'heritage'
export type ResidenceKind = 'current' | 'historical'

export type RelationshipBond =
  | 'blood'
  | 'adopted'
  | 'maternal-name'
  | 'undisclosed'

export type RelationshipStatus = 'Active' | 'Ended'

export type RelativeType =
  | 'Parent'
  | 'Mother'
  | 'Father'
  | 'Child'
  | 'Son'
  | 'Daughter'
  | 'Sibling'
  | 'Brother'
  | 'Sister'
  | 'Partner'
  | 'Spouse'
  | 'Husband'
  | 'Wife'

export type PersonLocationPayload = Partial<ResidenceValue>

// =====================================================
// RELATIVES
// =====================================================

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

// =====================================================
// TREE LOCATIONS
// =====================================================

export interface TreeLocation {
  id?: string
  city?: string | null
  country?: string | null
  countryCode?: string | null
  placeId?: number | null
  googlePlaceId?: string | null
  address?: string | null
  region?: string | null
  latitude?: number | null
  longitude?: number | null
  coarse?: boolean
  startsOn?: string | null
  endsOn?: string | null
  type: 1 | 2 | 'Current' | 'Historical' | ResidenceKind
}

// =====================================================
// TREE NODES AND EDGES
// =====================================================

export type PersonNodeType = VisibleBirthDate & {
  name: string
  surname: string
  yearOfBirth: string
  yearOfDeath: string | null
  isSelf?: boolean
  isPrivateRecord?: boolean
  isLiving?: boolean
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
  position: {
    x: number
    y: number
  }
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
  status?: RelationshipStatus | string | null
  endedAt?: string | null
}

// =====================================================
// TREE RESPONSE AND PERMISSIONS
// =====================================================

export type TreeResponse = {
  treeId?: string
  treeName?: string
  viewerId?: string | null
  role?: string | null
  permissions?: TreePermissions
  nodes: TreenNodeType[]
  edges: TreeEdgeType[]
  connections?: ConnectionRecord[]
  canUsePrivateConnections?: boolean
}

export interface TreePermissions {
  canViewTree?: boolean
  canViewProfiles: boolean
  canViewMemories?: boolean
  canSubmitChanges: boolean
  canSubmitStories?: boolean
  canEditOfficialRecords: boolean
  canReviewChanges?: boolean
  canManageMembers?: boolean
  canManagePermissions?: boolean
}

// =====================================================
// EXPLORER
// =====================================================

export interface ExplorerPlace {
  id: string
  name: string
  city: string
  region?: string |null
  country: string
  countryCode: string
  googlePlaceId?: string
  coordinates?: {
    lat: number
    lon: number
  } | null
  approximate?: boolean
  coarse?: boolean
}

export interface ExplorerArchive {
  treeId: string | null
  role?: string | null
  permissions?: TreePermissions
  partnerRelationshipIds: Record<string, string>
  relationshipBonds: Record<string, RelationshipBond>
  name: string
  viewerId: string | null
  illustrative: boolean
  connections?: ConnectionRecord[]
  canUsePrivateConnections: boolean
  people: ExplorerPerson[]
  places: ExplorerPlace[]
}

export interface ExplorerPerson {
  id: string
  firstName: string
  lastName: string
  birthYear: number | null
  birthDate?: string | null
  birthMonth?: number | null
  birthDateDisplay?: BirthDateDisplay | null
  deathYear: number | null
  generation: number
  branch: string
  parentIds: string[]
  motherId?: string | null
  fatherId?: string | null
  gender?: string | null
  partnerIds: string[]
  siblingIds: string[]
  residences: ExplorerResidence[]
  profileImageUrl?: string | null
  totemKey?: string | null
  relationLabel?: string | null
  isPrivateRecord?: boolean
}

export interface ExplorerResidence {
  id: string
  placeId: string
  kind: ResidenceKind
  startsOn?: string | null
  endsOn?: string | null
}

// =====================================================
// ADD PERSON
// =====================================================

export interface CreatePersonPayload {
  treeId?: string | null
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  relationType?: string | null
  targetPersonId?: string | null
  parentId?: string | null
  birthDate?: string | null
  birthYear?: number | null
  birthDateDisplay?: string | null
  birthPlace?: string | null
  currentCity?: string | null
  currentCountry?: string | null
  currentResidence?: PersonLocationPayload | null
  historicalResidence?: PersonLocationPayload | null
  race?: string | null
  isRoyalLineage?: boolean | null
  isLiving?: boolean
  gender?: string | null
  totem?: string | null
  totemKey?: string | null
  inheritTotem?: boolean
  lineageSide?: string | null
  relationKey?: string | null
  languageCode?: string | null
  bond?: string | null
}

export interface AddPersonResponse {
  id: string
  firstName?: string
  lastName?: string
  totemKey?: string | null
  totemId?: number | null
  message?: string
}

// =====================================================
// CREATE RELATIONSHIP
// =====================================================

export interface CreateRelationshipPayload {
  person1Id: string
  person2Id: string
  relationshipType?: string | null
  bond?: string | null
  lineageSide?: string | null
  customTerm?: string | null
  languageCode?: string | null
  anniversaryDate?: string | null
}

// =====================================================
// PERSON LIST ITEM
// Matches GET /api/tree/people
// =====================================================

export interface PersonListItem {
  id: string
  firstName: string
  lastName: string
  gender?: string | null
  birthYear?: number | null
  birthDate?: string | null
  birthMonth?: number | null
  birthDateDisplay?: BirthDateDisplay | null
  deathYear?: number | null
  isLiving: boolean
  isSelf: boolean
  generation?: number | null
  totemKey?: string | null
  totemId?: number | null
  relationLabel?: string | null
  profileImageUrl?: string | null
  locations?: TreeLocation[]
}

// =====================================================
// PERSON DETAIL
// Matches the TreeController ToDetail response
// =====================================================

export interface PersonDetail {
  id: string
  firstName: string
  lastName: string
  additionalName?: string | null
  gender?: string | null

  birthDate?: string | null
  birthMonth?: number | null
  birthDateDisplay?: BirthDateDisplay | null
  recordedBirthDate?: string | null
  birthYear?: number | null
  birthPlace?: string | null

  race?: string | null
  isRoyalLineage?: boolean | null

  deathDate?: string | null
  isLiving: boolean

  biography?: string | null

  totemKey?: string | null
  totemId?: number | null

  isSelf: boolean
  generation?: number | null

  createdAt?: string | null
  relationLabel?: string | null
  relationKey?: string | null
  lineageSide?: string | null

  locations?: TreeLocation[]
}

// =====================================================
// UPDATE PERSON PAYLOAD
// Matches the fields used by TreeController.UpdatePerson
// =====================================================

export interface UpdatePersonPayload {
  gender?: string | null

  updatesBirthDate?: boolean
  updatesBirthYear?: boolean
  birthDate?: string | null
  birthYear?: number | null
  birthDateDisplay?: string | null

  deathDate?: string | null

  firstName?: string | null
  lastName?: string | null
  isLiving?: boolean

  biography?: string | null

  updatesRace?: boolean
  race?: string | null

  updatesRoyalLineage?: boolean
  isRoyalLineage?: boolean | null

  relationKey?: string | null
  lineageSide?: string | null

  totemKey?: string | null
  totemId?: number | null

  updatesCurrentResidence?: boolean
  currentResidence?: PersonLocationPayload | null
  currentCity?: string | null
  currentCountry?: string | null

  updatesHistoricalResidence?: boolean
  historicalResidence?: PersonLocationPayload | null
  historicalCity?: string | null
  historicalCountry?: string | null
}
