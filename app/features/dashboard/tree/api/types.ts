// export type PersonNodeType = {
//     name: string
//     surname: string
//     yearOfBirth: string
//     yearOfDeath: string | null
// }

// export type TreenNodeType = {
//     id: string
//     type: string
//     position: { x: number; y: number }
//     data: PersonNodeType
// }

export type PersonNodeType = {
    name: string
    surname: string
    yearOfBirth: string
    yearOfDeath: string | null
    isSelf?: boolean
    gender?: string | null
    relationLabel?: string | null
    lineageSide?: string | null
}

export type TreenNodeType = {
    id: string
    type: string
    position: { x: number; y: number }
    data: PersonNodeType
}

export type TreeEdgeType = {
    id: string
    source: string   // parent id
    target: string   // child id
}

export type TreeResponse = {
    nodes: TreenNodeType[]
    edges: TreeEdgeType[]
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