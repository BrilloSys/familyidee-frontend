import type { ExplorerArchive, ExplorerPlace, ResidenceKind, TreeLocation, TreeResponse } from './types'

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

export function partnerKey(first: string, second: string) {
  return first < second ? first + ':' + second : second + ':' + first
}

function countryNameKey(country: string) {
  return country.trim().toLowerCase()
}

function recordPlace(location: TreeLocation, places: Map<string, ExplorerPlace>, countryCodes: Map<string, string>) {
  const country = location.country?.trim() ?? ''
  const countryCode = location.countryCode?.trim().toUpperCase() || countryCodes.get(countryNameKey(country)) || ''
  const name = location.city?.trim() || country || countryCode
  if (!name) return null

  const id = JSON.stringify([name.toLowerCase(), (countryCode || country).toLowerCase()])
  const { latitude: lat, longitude: lon } = location
  const coordinates = typeof lat === 'number' && typeof lon === 'number' &&
    Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0)
    ? { lat, lon } : null

  const existing = places.get(id)
  if (!existing) {
    places.set(id, { id, name, country, countryCode, coordinates })
  } else {
    existing.country ||= country
    existing.coordinates ??= coordinates
  }
  return id
}

export function toExplorerArchive(tree: TreeResponse, illustrative = false): ExplorerArchive {
  const nodes = tree.nodes ?? []
  const byId = new Map(nodes.map(node => [node.id, node]))
  const parents = new Map<string, Set<string>>()
  const partners = new Map<string, Set<string>>()
  const places = new Map<string, ExplorerPlace>()
  const partnerRelationshipIds: Record<string, string> = {}
  const countryCodes = new Map<string, string>()

  function linkParent(parentId: string, childId: string) {
    if (parentId !== childId && byId.has(parentId) && byId.has(childId))
      addLink(parents, childId, parentId)
  }

  function linkPartners(firstId: string, secondId: string, relationshipId?: string | null) {
    if (firstId === secondId || !byId.has(firstId) || !byId.has(secondId)) return
    addLink(partners, firstId, secondId)
    addLink(partners, secondId, firstId)
    if (relationshipId) partnerRelationshipIds[partnerKey(firstId, secondId)] = relationshipId
  }

  for (const { id, data } of nodes) {
    for (const parent of data.parentIds ?? []) linkParent(parent, id)
    if (data.spouseId) linkPartners(id, data.spouseId)
    for (const location of data.locations ?? []) {
      const name = countryNameKey(location.country ?? '')
      const code = location.countryCode?.trim().toUpperCase()
      if (name && code) {
        const previous = countryCodes.get(name)
        countryCodes.set(name, previous === undefined || previous === code ? code : '')
      }
    }
  }

  for (const edge of tree.edges ?? []) {
    const kind = edge.relationType?.trim().toLowerCase()
    if (kind === 'spouse' || kind === 'partner' || kind === 'husband' || kind === 'wife') {
      linkPartners(edge.source, edge.target, edge.relationshipId)
    } else if (!byId.get(edge.target)?.data.parentIds &&
      (kind === 'parent' || (!kind && (!edge.sourceHandle || edge.sourceHandle === 'bottom')))) {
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
  const viewerId = tree.viewerId === undefined
    ? nodes.find(node => node.data.isSelf)?.id ?? null
    : tree.viewerId && byId.has(tree.viewerId) ? tree.viewerId : null

  return {
    treeId: tree.treeId ?? null,
    role: tree.role,
    permissions: tree.permissions,
    partnerRelationshipIds,
    name: tree.treeName?.trim() || 'Your family tree',
    viewerId,
    illustrative,
    people: nodes.map(({ id, data, position }) => {
      const residences = (data.locations ?? []).flatMap(location => {
        const kind = residenceKind(location.type)
        const placeId = kind ? recordPlace(location, places, countryCodes) : null
        return kind && placeId
          ? [{ id: location.id ?? id + ':' + kind + ':' + placeId, placeId, kind }]
          : []
      })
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
        residences,
        profileImageUrl: data.profileImageUrl,
        totemKey: data.totemKey,
        relationLabel: id === viewerId ? 'Self' : data.relationLabel === 'Self' ? null : data.relationLabel,
      }
    }),
    places: [...places.values()],
  }
}
