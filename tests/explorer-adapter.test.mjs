import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { partnerKey, toExplorerArchive, withResidenceCoordinates } from '../app/features/dashboard/tree/api/explorer.ts'
import { googlePlaceCoordinates } from '../app/utils/googlePlaces.ts'

const node = (id, data = {}) => ({
  id, type: 'person', position: { x: 0, y: data.generation ?? 0 },
  data: { name: id, surname: '', yearOfBirth: '', yearOfDeath: null, generation: 0, ...data },
})

test('uses the authenticated viewer and separates recorded parent and partner IDs', () => {
  const tree = {
    treeId: 'tree',
    viewerId: 'member',
    nodes: [
      node('creator', { isSelf: true, relationLabel: 'Self' }),
      node('mother'), node('father'),
      node('member', { generation: 1, parentIds: ['mother', 'father', 'inaccessible'], spouseId: 'creator' }),
    ],
    edges: [
      { id: 'stored-link', source: 'creator', target: 'member', relationType: 'Spouse', relationshipId: 'relationship-id' },
      { id: 'legacy-edge', source: 'creator', target: 'member', relationType: 'parent' },
    ],
  }
  const result = toExplorerArchive(tree)
  const member = result.people.find(person => person.id === 'member')
  assert.equal(result.viewerId, 'member')
  assert.equal(result.people[0].relationLabel, null)
  assert.deepEqual(member.parentIds, ['mother', 'father'])
  assert.deepEqual(member.partnerIds, ['creator'])
  assert.equal(result.partnerRelationshipIds[partnerKey('member', 'creator')], 'relationship-id')
  assert.equal(toExplorerArchive({ ...tree, viewerId: null }).viewerId, null)
})

test('groups the same place across residence records while preserving their IDs and unknown coordinates', () => {
  const result = toExplorerArchive({
    edges: [],
    nodes: [
      node('A', { locations: [
        { id: 'a-now', city: 'Pretoria', country: 'South Africa', countryCode: 'ZA', latitude: -25.7, longitude: 28.2, type: 1 },
        { id: 'a-then', city: 'Pretoria', country: 'South Africa', type: 'Historical' },
      ] }),
      node('B', { locations: [{ id: 'b-now', city: 'pretoria', countryCode: 'za', type: 'Current' }] }),
      node('C', { locations: [{ id: 'c-now', city: 'Giyani', country: 'South Africa', latitude: 0, longitude: 0, type: 1 }] }),
    ],
  })
  const [first, second, third] = result.people
  assert.equal(result.places.length, 2)
  assert.equal(first.residences[0].placeId, second.residences[0].placeId)
  assert.deepEqual(first.residences.map(({ id, kind }) => [id, kind]), [['a-now', 'current'], ['a-then', 'historical']])
  assert.equal(second.residences[0].id, 'b-now')
  assert.equal(third.birthYear, null)
  assert.equal(result.places.find(p => p.id === third.residences[0].placeId).coordinates, null)
})

const readCityIndex = async code => JSON.parse(gunzipSync(await readFile(new URL(
  `../public/images/family-explorer/places/${code}.json.gz`, import.meta.url,
))))

test('maps existing residences saved with only city and country and keeps recorded coordinates', async () => {
  const archive = toExplorerArchive({
    edges: [],
    nodes: [
      node('A', { locations: [
        { city: ' Giyani ', country: 'South Africa', latitude: 0, longitude: 0, type: 1 },
        { city: 'Nelspruit', country: 'South Africa', type: 2 },
      ] }),
      node('B', { locations: [
        { city: 'giyani', country: 'ZAF', type: 'Current' },
        { city: 'London', country: 'U.K.', type: 'Historical' },
        { city: 'Johannesburg', countryCode: 'ZA', latitude: -26.18, longitude: 28.02, type: 1 },
      ] }),
    ],
  })
  const requestedCountries = []
  const mapped = await withResidenceCoordinates(archive, code => {
    requestedCountries.push(code)
    return readCityIndex(code)
  })
  assert.deepEqual(requestedCountries.sort(), ['GB', 'ZA'])
  assert.equal(mapped.people[0].residences[0].placeId, mapped.people[1].residences[0].placeId)
  const [giyani, nelspruit, london, johannesburg] = mapped.places
  assert.equal(giyani.approximate, true)
  assert.ok(Math.abs(giyani.coordinates.lat - (-23.30)) < 0.05)
  assert.ok(Math.abs(nelspruit.coordinates.lon - 30.97) < 0.05)
  assert.ok(Math.abs(london.coordinates.lat - 51.51) < 0.05)
  assert.deepEqual(johannesburg.coordinates, { lat: -26.18, lon: 28.02 })
  assert.equal(johannesburg.approximate, undefined)
  assert.equal(archive.places[0].coordinates, null)
})

test('keeps ambiguous residences selectable and resolves other countries if an index fails', async () => {
  const archive = toExplorerArchive({
    edges: [],
    nodes: [node('A', { locations: [
      { city: 'New York', country: 'USA', type: 1 },
      { city: 'Springfield', country: 'United States', type: 2 },
      { city: 'London', country: 'United Kingdom', type: 2 },
    ] })],
  })
  const mapped = await withResidenceCoordinates(archive, code => code === 'GB'
    ? Promise.reject(new Error('Unavailable'))
    : readCityIndex(code))
  const [newYork, springfield, london] = mapped.places
  assert.ok(Math.abs(newYork.coordinates.lat - 40.71) < 0.05)
  assert.equal(springfield.coordinates, null)
  assert.equal(london.coordinates, null)
  assert.equal(mapped.people[0].residences.length, 3)
})

test('Google addresses group by saved place ID and use provider coordinates only for precise records', async () => {
  const address = { city: 'Pretoria', countryCode: 'ZA', address: 'Family address', googlePlaceId: 'fixture-place-a',
    latitude: -25.7, longitude: 28.2, type: 1 }
  const archive = toExplorerArchive({ edges: [], nodes: [
    node('first', { locations: [address] }),
    node('second', { locations: [{ ...address, type: 2 }, { ...address, googlePlaceId: 'fixture-place-b' }] }),
    node('coarse', { locations: [{ ...address, coarse: true }] }),
  ] })
  const mapped = await withResidenceCoordinates(archive, () => assert.fail('Google and coarse places must skip the city index'))
  const [first, second, coarse] = mapped.places
  assert.deepEqual(mapped.places.map(place => place.name), ['Family address', 'Family address', 'Pretoria'])
  assert.equal(first.googlePlaceId, 'fixture-place-a')
  assert.equal(second.googlePlaceId, 'fixture-place-b')
  assert.equal(first.id, mapped.people[1].residences[0].placeId)
  assert.notEqual(first.id, second.id)
  assert.equal(coarse.googlePlaceId, undefined)
  assert(mapped.places.every(place => place.coordinates === null))

  const selected = { id: first.googlePlaceId, location: { lat: () => -25.74, lng: () => 28.19 } }
  assert.deepEqual(googlePlaceCoordinates(first.googlePlaceId, selected), { lat: -25.74, lon: 28.19 })
  assert.equal(googlePlaceCoordinates(second.googlePlaceId, selected), null)
  assert.equal(googlePlaceCoordinates(first.googlePlaceId, { ...selected, location: { ...selected.location, lat: () => NaN } }), null)
})
