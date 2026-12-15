import countries from './residence-countries.json' with { type: 'json' }
import type { ExplorerArchive, ExplorerPlace, RelationshipBond, ResidenceKind, TreeLocation, TreeResponse } from './types'

const countryInfo: Record<string, { iso3: string; name: string }> = countries

function placeNameKey(name: string) {
  return name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[.'’]/g, '').replace(/[\s\p{Pd}]+/gu, ' ').trim()
}

const codeByCountryName = new Map(Object.entries({
  'republic of south africa': 'ZA', rsa: 'ZA',
  uk: 'GB', 'great britain': 'GB', britain: 'GB', england: 'GB', scotland: 'GB', wales: 'GB', 'northern ireland': 'GB',
  'united states of america': 'US', swaziland: 'SZ', 'czech republic': 'CZ',
}))
const englishCountryNames = new Intl.DisplayNames('en', { type: 'region' })
for (const [code, { iso3, name }] of Object.entries(countryInfo)) {
  for (const label of [code, iso3, name, englishCountryNames.of(code)]) {
    if (label) codeByCountryName.set(placeNameKey(label), code)
  }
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

export function partnerKey(first: string, second: string) {
  return first < second ? first + ':' + second : second + ':' + first
}

function recordPlace(location: TreeLocation, places: Map<string, ExplorerPlace>, countryCodes: Map<string, string>) {
  const recordedCountry = location.country?.trim() ?? ''
  const recordedCode = location.countryCode?.trim() ?? ''
  const countryCode = codeByCountryName.get(placeNameKey(recordedCode)) || codeByCountryName.get(placeNameKey(recordedCountry)) ||
    recordedCode.toUpperCase() || countryCodes.get(placeNameKey(recordedCountry)) || ''
  const country = recordedCountry || countryInfo[countryCode]?.name || ''
  const city = location.city?.trim() ?? ''
  const googlePlaceId = location.coarse ? undefined : location.googlePlaceId?.trim() || undefined
  const address = location.coarse ? undefined : location.address?.trim()
  const name = address || city || country || countryCode || (googlePlaceId ? 'Google Maps place' : '')
  if (!name) return null

  const id = googlePlaceId ? 'google:' + googlePlaceId
    : location.placeId && !location.coarse ? 'geonames:' + location.placeId
      : JSON.stringify([placeNameKey(name), placeNameKey(countryCode || country), ...(location.coarse ? ['coarse'] : [])])
  const { latitude: lat, longitude: lon } = location
  const coordinates = !location.coarse && !googlePlaceId && typeof lat === 'number' && typeof lon === 'number' &&
    Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && (lat !== 0 || lon !== 0)
    ? { lat, lon } : null

  const existing = places.get(id)
  if (!existing) {
    places.set(id, { id, name, city, region: location.region, country, countryCode, coordinates, googlePlaceId,
      approximate: !location.coarse && !googlePlaceId && location.placeId ? true : undefined, coarse: location.coarse })
  } else {
    if (existing.name === 'Google Maps place' && address) existing.name = address
    existing.city ||= city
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
  const siblings = new Map<string, Set<string>>()
  const places = new Map<string, ExplorerPlace>()
  const partnerRelationshipIds: Record<string, string> = {}
  const relationshipBonds: Record<string, RelationshipBond> = {}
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
      const name = placeNameKey(location.country ?? '')
      const code = location.countryCode?.trim().toUpperCase()
      if (name && code) {
        const previous = countryCodes.get(name)
        countryCodes.set(name, previous === undefined || previous === code ? code : '')
      }
    }
  }

  for (const edge of tree.edges ?? []) {
    const kind = edge.relationType?.trim().toLowerCase()
    if (edge.bond) relationshipBonds[partnerKey(edge.source, edge.target)] = edge.bond
    if (kind === 'spouse' || kind === 'partner' || kind === 'husband' || kind === 'wife') {
      linkPartners(edge.source, edge.target, edge.relationshipId)
    } else if ((kind === 'sibling' || kind === 'brother' || kind === 'sister') && edge.source !== edge.target && byId.has(edge.source) && byId.has(edge.target)) {
      addLink(siblings, edge.source, edge.target)
      addLink(siblings, edge.target, edge.source)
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
    relationshipBonds,
    name: tree.treeName?.trim() || 'Your family tree',
    viewerId,
    illustrative,
    connections: tree.connections?.filter(connection => byId.has(connection.fromPersonId) && byId.has(connection.toPersonId)),
    canUsePrivateConnections: !!tree.canUsePrivateConnections,
    people: nodes.map(({ id, data, position }) => {
      const residences = (data.locations ?? []).flatMap(location => {
        const kind = residenceKind(location.type)
        const placeId = kind ? recordPlace(location, places, countryCodes) : null
        return kind && placeId
          ? [{ id: location.id ?? id + ':' + kind + ':' + placeId, placeId, kind,
              ...(location.startsOn ? { startsOn: location.startsOn } : {}),
              ...(location.endsOn ? { endsOn: location.endsOn } : {}) }]
          : []
      })
      return {
        id,
        firstName: data.name?.trim() || (data.surname?.trim() ? '' : 'Unnamed'),
        lastName: data.surname?.trim() || '',
        birthYear: recordedYear(data.yearOfBirth),
        birthDate: data.birthDate,
        birthMonth: data.birthMonth,
        birthDateDisplay: data.birthDateDisplay,
        deathYear: recordedYear(data.yearOfDeath),
        generation: useRecordedGenerations
          ? (data.generation ?? firstGeneration) - firstGeneration + 1
          : generationForRow.get(position.y) ?? 1,
        branch: data.lineageSide?.trim() || 'Unassigned',
        parentIds: [...(parents.get(id) ?? [])],
        motherId: data.motherId,
        fatherId: data.fatherId,
        gender: data.gender,
        partnerIds: [...(partners.get(id) ?? [])],
        siblingIds: [...(siblings.get(id) ?? [])],
        residences,
        isPrivateRecord: data.isPrivateRecord,
        profileImageUrl: data.profileImageUrl,
        totemKey: data.totemKey,
        relationLabel: id === viewerId ? 'Self' : data.relationLabel === 'Self' ? null : data.relationLabel,
      }
    }),
    places: [...places.values()],
  }
}

type CityIndex = Record<string, [latitude: number, longitude: number]>
const cityIndexes = new Map<string, Promise<CityIndex>>()

function loadCityIndex(code: string): Promise<CityIndex> {
  const cached = cityIndexes.get(code)
  if (cached) return cached

  const request = fetch(`/images/family-explorer/places/${code}.json.gz`)
    .then(response => {
      if (!response.ok || !response.body) throw new Error('City index unavailable')
      // Nitro serves the gzip encoding directly. Vite serves the compressed file as-is.
      const data = response.headers.get('Content-Encoding') === 'gzip' ? response :
        new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
      return data.json() as Promise<CityIndex>
    })
    .catch(error => {
      cityIndexes.delete(code)
      throw error
    })
  cityIndexes.set(code, request)
  return request
}

export async function withResidenceCoordinates(archive: ExplorerArchive, loadIndex = loadCityIndex): Promise<ExplorerArchive> {
  const countriesToLookUp = new Set(archive.places.flatMap(place =>
    !place.coarse && !place.googlePlaceId && !place.coordinates && place.city && Object.hasOwn(countryInfo, place.countryCode) ? [place.countryCode] : []))
  if (!countriesToLookUp.size) return archive

  const indexes = new Map<string, CityIndex>()
  await Promise.all([...countriesToLookUp].map(async code => {
    try {
      indexes.set(code, await loadIndex(code))
    } catch {
      // The residence remains selectable if its country index is unavailable.
    }
  }))

  return {
    ...archive,
    places: archive.places.map(place => {
      if (place.coarse || place.googlePlaceId || place.coordinates || !place.city) return place
      const index = indexes.get(place.countryCode)
      const city = placeNameKey(place.city)
      const coordinates = index && Object.hasOwn(index, city) ? index[city] : undefined
      if (!coordinates) return place
      const [lat, lon] = coordinates
      return { ...place, coordinates: { lat, lon }, approximate: true }
    }),
  }
}
