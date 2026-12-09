export type TreeMode = 'linked' | 'tree' | 'earth'
export type ExplorerView = 'linked' | 'atlas' | 'register'
export type ExplorerTheme = 'familyid' | 'heritage'
export type ResidenceKind = 'current' | 'historical'

export interface TreeLocation {
  id?: string
  city?: string | null
  country?: string | null
  countryCode?: string | null
  latitude?: number | null
  longitude?: number | null
  type: 1 | 2 | 'Current' | 'Historical' | ResidenceKind
}

export type PersonNodeType = {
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
  coordinates: { lat: number; lon: number } | null
  approximate?: boolean
}

export interface ExplorerPerson {
  id: string
  firstName: string
  lastName: string
  birthYear: number | null
  deathYear: number | null
  generation: number
  branch: string
  parentIds: string[]
  partnerIds: string[]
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
export interface PersonListItem {
  id: string
  firstName: string
  lastName: string
  gender: string | null
  birthYear: number | null
  deathYear: number | null
  isLiving: boolean
  isSelf: boolean
  generation: number
  relationLabel: string | null
}

export interface PersonDetail {
  id: string
  firstName: string
  lastName: string
  gender: string | null
  birthDate: string | null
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
}

export interface UpdatePersonPayload {
  firstName: string
  lastName: string
  gender?: 'Male' | 'Female' | 'Other' | null
  birthDate?: string | null
  deathDate?: string | null
  isLiving: boolean
  biography?: string | null
  totemKey?: string | null
  currentCity?: string | null
  currentCountry?: string | null
  historicalCity?: string | null
  historicalCountry?: string | null
}
