export type TreeMode = 'linked' | 'tree' | 'earth'
export type ExplorerView = 'linked' | 'atlas' | 'register'
export type ExplorerTheme = 'familyid' | 'heritage'
export type ResidenceKind = 'current' | 'historical'

export interface TreeLocation {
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
}

export type TreeResponse = {
    treeId?: string
    treeName?: string
    viewerId?: string
    nodes: TreenNodeType[]
    edges: TreeEdgeType[]
}

export interface ExplorerPlace {
  id: string
  name: string
  country: string
  countryCode: string
  coordinates: { lat: number; lon: number } | null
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
  residences: { placeId: string; kind: ResidenceKind }[]
  profileImageUrl?: string | null
  totemKey?: string | null
  relationLabel?: string | null
}

export interface ExplorerArchive {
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
}

export interface UpdatePersonPayload {
  firstName: string
  lastName: string
  gender?: 'Male' | 'Female' | 'Other' | null
  birthDate?: string | null
  deathDate?: string | null
  isLiving: boolean
  biography?: string | null
}
