import assert from 'node:assert/strict'
import { test } from 'node:test'
import { partnerKey, toExplorerArchive } from '../app/features/dashboard/tree/api/explorer.ts'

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
