import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import useWretch from '~/composables/use-wretch'
import type {
  TreeResponse,
  TreeLocation,
  ExplorerArchive,
  ExplorerPlace,
  ResidenceKind,
  DashboardSummary,
  CreatePersonPayload,
  AddPersonResponse,
  PersonListItem,
  PersonDetail,
  UpdatePersonPayload,
} from './types'

const fetchTree = () =>
  useWretch('base').url('/api/tree?includeLocations=true').get().json<TreeResponse>()

const useTree = () =>
  useQuery({
    queryKey: ['tree'],
    queryFn: fetchTree,
    enabled: import.meta.client,
    retry: false,
  })

const useDashboardSummary = () =>
  useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () =>
      useWretch('base').url('/api/dashboard/summary').get().json<DashboardSummary>(),
    enabled: import.meta.client,
    retry: false,
  })

const usePeople = () =>
  useQuery({
    queryKey: ['people'],
    queryFn: () => useWretch('base').url('/api/tree/people').get().json<PersonListItem[]>(),
    enabled: import.meta.client,
    retry: false,
  })

const usePerson = (id: Ref<string | null>) =>
  useQuery({
    queryKey: ['person', id],
    queryFn: () =>
      useWretch('base').url(`/api/tree/people/${id.value}`).get().json<PersonDetail>(),
    enabled: computed(() => !!id.value && import.meta.client),
    retry: false,
  })

const useAddPerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePersonPayload) =>
      useWretch('base')
        .url('/api/tree/people')
        .json(payload)
        .post()
        .json<AddPersonResponse>(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
      queryClient.invalidateQueries({ queryKey: ['tree'] })
      queryClient.invalidateQueries({ queryKey: ['people'] })
    },
  })
}

const useUpdatePerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: UpdatePersonPayload & { id: string }) =>
      useWretch('base').url(`/api/tree/people/${id}`).json(body).put().json<PersonDetail>(),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['person', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['people'] })
      queryClient.invalidateQueries({ queryKey: ['tree'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
    },
  })
}

function addLink(links: Map<string, Set<string>>, personId: string, relativeId: string) {
  let relatives = links.get(personId)
  if (!relatives) {
    relatives = new Set()
    links.set(personId, relatives)
  }
  relatives.add(relativeId)
}

function recordedYear(value: string | null) {
  const year = Number(value)
  return Number.isInteger(year) && year > 0 ? year : null
}

function residenceKind(type: TreeLocation['type']): ResidenceKind | null {
  if (type === 1 || type === 'Current' || type === 'current') return 'current'
  if (type === 2 || type === 'Historical' || type === 'historical') return 'historical'
  return null
}

function recordPlace(location: TreeLocation, places: Map<string, ExplorerPlace>) {
  const country = location.country?.trim() ?? ''
  const countryCode = location.countryCode?.trim().toUpperCase() ?? ''
  const name = location.city?.trim() || country || countryCode
  if (!name) return null

  // Location rows belong to individual people. Group the same city and country
  // across those rows instead of grouping by the residence row's database ID.
  const id = JSON.stringify([name, country || countryCode].map(part => part.toLowerCase()))
  const { latitude: lat, longitude: lon } = location
  // The API uses (0, 0) when no coordinates have been recorded.
  const coordinates = typeof lat === 'number' && typeof lon === 'number' &&
    Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0)
    ? { lat, lon } : null

  const existing = places.get(id)
  if (!existing) {
    places.set(id, { id, name, country, countryCode, coordinates })
  } else if (!existing.coordinates && coordinates) {
    existing.coordinates = coordinates
  }
  return id
}

function toExplorerArchive(tree: TreeResponse, illustrative = false): ExplorerArchive {
  const nodes = tree.nodes ?? []
  const peopleIds = new Set(nodes.map(node => node.id))
  const parents = new Map<string, Set<string>>()
  const partners = new Map<string, Set<string>>()
  const places = new Map<string, ExplorerPlace>()

  function linkParent(parentId: string, childId: string) {
    if (parentId !== childId && peopleIds.has(parentId) && peopleIds.has(childId)) {
      addLink(parents, childId, parentId)
    }
  }

  function linkPartners(firstId: string, secondId: string) {
    if (firstId !== secondId && peopleIds.has(firstId) && peopleIds.has(secondId)) {
      addLink(partners, firstId, secondId)
      addLink(partners, secondId, firstId)
    }
  }

  for (const { id, data } of nodes) {
    for (const parent of data.parentIds ?? []) linkParent(parent, id)
    if (data.spouseId) linkPartners(id, data.spouseId)
  }

  for (const edge of tree.edges ?? []) {
    const kind = edge.relationType?.toLowerCase()
    if (kind === 'spouse' || kind === 'partner') {
      linkPartners(edge.source, edge.target)
    } else if (kind === 'parent' || (!kind && (!edge.sourceHandle || edge.sourceHandle === 'bottom'))) {
      // Older tree responses had parent edges without a relationship label.
      linkParent(edge.source, edge.target)
    }
  }

  const useRecordedGenerations = nodes.every(node =>
    typeof node.data.generation === 'number' && Number.isInteger(node.data.generation))
  const generationRows = [...new Set(nodes.map(node => node.position.y))].sort((a, b) => a - b)
  const generationForRow = new Map(generationRows.map((row, index) => [row, index + 1]))
  const firstGeneration = nodes.length
    ? nodes.reduce((oldest, node) => Math.min(oldest, node.data.generation ?? 0), Infinity)
    : 0

  return {
    name: tree.treeName?.trim() || 'Your family tree',
    viewerId: tree.viewerId && peopleIds.has(tree.viewerId)
      ? tree.viewerId
      : nodes.find(node => node.data.isSelf)?.id ?? null,
    illustrative,
    people: nodes.map(({ id, data, position }) => {
      const residences = new Map<string, { placeId: string; kind: ResidenceKind }>()
      for (const location of data.locations ?? []) {
        const kind = residenceKind(location.type)
        if (!kind) continue
        const placeId = recordPlace(location, places)
        if (placeId) residences.set(kind + placeId, { placeId, kind })
      }

      return {
        id,
        firstName: data.name?.trim() || 'Unnamed',
        lastName: data.surname?.trim() || '',
        birthYear: recordedYear(data.yearOfBirth),
        deathYear: recordedYear(data.yearOfDeath),
        generation: useRecordedGenerations
          ? (data.generation ?? firstGeneration) - firstGeneration + 1
          : generationForRow.get(position.y) ?? 1,
        branch: data.lineageSide?.trim() || 'Unassigned',
        parentIds: [...(parents.get(id) ?? [])],
        partnerIds: [...(partners.get(id) ?? [])],
        residences: [...residences.values()],
        profileImageUrl: data.profileImageUrl,
        totemKey: data.totemKey,
        relationLabel: data.relationLabel,
      }
    }),
    places: [...places.values()],
  }
}

// The supplied Mohlare archive is an opt-in illustration. A real tree, even
// one without members or mapped residences, always keeps its recorded data.
const examplePlaces = [
  { id: 'polokwane', name: 'Polokwane', country: 'South Africa', code: 'ZA', lat: -23.9045, lon: 29.4689 },
  { id: 'johannesburg', name: 'Johannesburg', country: 'South Africa', code: 'ZA', lat: -26.2041, lon: 28.0473 },
  { id: 'pretoria', name: 'Pretoria', country: 'South Africa', code: 'ZA', lat: -25.7479, lon: 28.2293 },
  { id: 'cape-town', name: 'Cape Town', country: 'South Africa', code: 'ZA', lat: -33.9249, lon: 18.4241 },
  { id: 'london', name: 'London', country: 'United Kingdom', code: 'GB', lat: 51.5074, lon: -0.1278 },
  { id: 'manchester', name: 'Manchester', country: 'United Kingdom', code: 'GB', lat: 53.4808, lon: -2.2426 },
  { id: 'gaborone', name: 'Gaborone', country: 'Botswana', code: 'BW', lat: -24.6282, lon: 25.9231 },
  { id: 'harare', name: 'Harare', country: 'Zimbabwe', code: 'ZW', lat: -17.8252, lon: 31.0335 },
  { id: 'toronto', name: 'Toronto', country: 'Canada', code: 'CA', lat: 43.6532, lon: -79.3832 },
  { id: 'perth', name: 'Perth', country: 'Australia', code: 'AU', lat: -31.9523, lon: 115.8613 },
]

type PersonRow = [given: string, surname: string, birth: number, death: number | null, place: string]
type HouseholdRow = [id: string, parent: string | null, branch: string, generation: number, members: PersonRow[]]

const exampleHouseholds: HouseholdRow[] = [
  ['founders', null, 'Founders', 1, [
    ['Elias', 'Mohlare', 1919, 1994, 'polokwane'],
    ['Ruth', 'Mohlare', 1924, 2006, 'polokwane'],
  ]],
  ['kgosi', 'founders', 'Kgosi', 2, [
    ['Kgosi', 'Mohlare', 1945, 2016, 'polokwane'],
    ['Lerato', 'Mohlare', 1949, 2022, 'pretoria'],
  ]],
  ['mpho', 'founders', 'Mpho', 2, [
    ['Mpho', 'Dlamini', 1950, null, 'johannesburg'],
    ['Themba', 'Dlamini', 1948, 2019, 'johannesburg'],
  ]],
  ['joseph', 'founders', 'Joseph', 2, [
    ['Joseph', 'Mohlare', 1954, null, 'gaborone'],
    ['Nomsa', 'Mohlare', 1956, null, 'gaborone'],
  ]],
  ['thabo', 'kgosi', 'Kgosi', 3, [
    ['Thabo', 'Mohlare', 1971, null, 'pretoria'],
    ['Naledi', 'Mohlare', 1973, null, 'pretoria'],
  ]],
  ['kabelo', 'kgosi', 'Kgosi', 3, [
    ['Kabelo', 'Mohlare', 1975, null, 'london'],
  ]],
  ['lindiwe', 'mpho', 'Mpho', 3, [
    ['Lindiwe', 'Khumalo', 1972, null, 'cape-town'],
    ['Sipho', 'Khumalo', 1974, null, 'cape-town'],
  ]],
  ['karabo', 'joseph', 'Joseph', 3, [
    ['Karabo', 'Mohlare', 1980, null, 'harare'],
    ['Palesa', 'Mohlare', 1982, null, 'harare'],
  ]],
  ['nandi', 'joseph', 'Joseph', 3, [
    ['Nandi', 'Mohlare', 1985, null, 'perth'],
  ]],
  ['amogelang', 'thabo', 'Kgosi', 4, [
    ['Amogelang', 'Mohlare', 1996, null, 'johannesburg'],
    ['Sanele', 'Mohlare', 1995, null, 'johannesburg'],
  ]],
  ['boitumelo', 'thabo', 'Kgosi', 4, [
    ['Boitumelo', 'Mohlare', 2002, null, 'toronto'],
  ]],
  ['kaebetswe', 'kabelo', 'Kgosi', 4, [
    ['Kaebetswe', 'Mohlare', 2000, null, 'london'],
  ]],
  ['lesedi', 'lindiwe', 'Mpho', 4, [
    ['Lesedi', 'Khumalo', 2000, null, 'manchester'],
    ['Kagiso', 'Khumalo', 1998, null, 'manchester'],
  ]],
  ['reitumetse', 'karabo', 'Joseph', 4, [
    ['Reitumetse', 'Mohlare', 2004, null, 'gaborone'],
  ]],
  ['mosa', 'nandi', 'Joseph', 4, [
    ['Mosa', 'Mohlare', 2008, null, 'perth'],
  ]],
  ['lethabo', 'amogelang', 'Kgosi', 5, [
    ['Lethabo', 'Mohlare', 2020, null, 'johannesburg'],
  ]],
  ['imani', 'amogelang', 'Kgosi', 5, [
    ['Imani', 'Mohlare', 2023, null, 'johannesburg'],
  ]],
  ['zuri', 'kaebetswe', 'Kgosi', 5, [
    ['Zuri', 'Mohlare', 2025, null, 'london'],
  ]],
  ['ayanda', 'lesedi', 'Mpho', 5, [
    ['Ayanda', 'Khumalo', 2024, null, 'manchester'],
  ]],
]

function getIllustrativeArchive() {
  const ids = new Map(exampleHouseholds.map(([householdId, , , , members]) =>
    [householdId, members.map(([given]) => given.toLowerCase())]))
  const places = new Map(examplePlaces.map(place => [place.id, place]))
  return toExplorerArchive({
    treeName: 'The Mohlare family',
    viewerId: 'kaebetswe',
    edges: [],
    nodes: exampleHouseholds.flatMap(([householdId, parent, branch, generation, members], row) => {
      const partners = ids.get(householdId) ?? []
      return members.map(([given, surname, birth, death, placeId], index) => {
        const id = given.toLowerCase()
        const place = places.get(placeId)
        return {
          id,
          type: 'person',
          position: { x: row, y: generation },
          data: {
            name: given,
            surname,
            yearOfBirth: String(birth),
            yearOfDeath: death === null ? null : String(death),
            generation,
            lineageSide: branch,
            parentIds: index === 0 && parent ? ids.get(parent) : [],
            spouseId: partners.find(partner => partner !== id),
            locations: place ? [{
              city: place.name,
              country: place.country,
              countryCode: place.code,
              latitude: place.lat,
              longitude: place.lon,
              type: death === null ? 'Current' : 'Historical',
            }] : [],
          },
        }
      })
    }),
  }, true)
}

const useExplorer = (illustrative: Ref<boolean>) =>
  useQuery({
    queryKey: computed(() => ['tree', 'explorer', illustrative.value] as const),
    queryFn: async ({ queryKey: [, , useIllustration] }): Promise<ExplorerArchive> => {
      if (useIllustration) return getIllustrativeArchive()
      try {
        return toExplorerArchive(await fetchTree())
      } catch (error) {
        const status = (error as { status?: number })?.status
        // The tree endpoint returns 404 for an account without an accessible tree.
        if (status === 404) return toExplorerArchive({ nodes: [], edges: [] })
        if (status === 501) return getIllustrativeArchive()
        throw error
      }
    },
    enabled: import.meta.client,
    retry: false,
  })

export const treeApiFactory = {
  queries: { useTree, useExplorer, useDashboardSummary, usePeople, usePerson },
  mutations: { useAddPerson, useUpdatePerson },
}
