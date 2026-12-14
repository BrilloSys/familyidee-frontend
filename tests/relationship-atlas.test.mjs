import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeOn, displayedInLayer, siblingBasis } from '../app/features/dashboard/tree/api/connections.ts'
import { connectionPaths } from '../app/features/dashboard/tree/connectionPaths.ts'
import { toExplorerArchive, withResidenceCoordinates } from '../app/features/dashboard/tree/api/explorer.ts'

const record = (from, to, fields = {}, attributes = {}) => ({
  id: [from, to, fields.role ?? 'biological-parent'].join(':'),
  fromPersonId: from, toPersonId: to,
  fields: { role: 'biological-parent', evidence: 'supported', visibility: 'family', side: 'neutral', ...fields },
  isParentage: true, layer: 'origins', ...attributes,
})

test('a shared parent connects only to each recorded child set and does not imply a partnership', () => {
  const records = [record('Nandi', 'Lebo'), record('Sipho', 'Lebo'),
    record('Nandi', 'Maya'), record('Daniel', 'Maya')]
  const positions = new Map([
    ['Sipho', { x: 100, y: 90 }], ['Nandi', { x: 350, y: 90 }], ['Daniel', { x: 600, y: 90 }],
    ['Lebo', { x: 240, y: 302 }], ['Maya', { x: 480, y: 302 }],
  ])
  const paths = connectionPaths(records, positions, new Set(), null, 212, 38)
  assert.deepEqual(paths.filter(edge => edge.childId === 'Lebo').map(edge => edge.parentIds), [['Nandi', 'Sipho']])
  assert.deepEqual(paths.filter(edge => edge.childId === 'Maya').map(edge => edge.parentIds), [['Nandi', 'Daniel']])
  assert.equal(paths.some(edge => edge.kind === 'partner'), false)
  assert(paths.every(edge => !/[CLQS]/.test(edge.path)))
  assert.equal(siblingBasis('Lebo', 'Maya', records), 'Biological half-siblings')
  assert.equal(siblingBasis('Lebo', 'Maya', records.slice(0, 3)), 'Shared parent recorded')
})

test('identical parent sets share a bus while adoptive and biological roles keep different patterns', () => {
  const records = [record('A', 'C'), record('B', 'C'), record('A', 'D'), record('B', 'D'),
    record('A', 'E'), record('B', 'E', { role: 'adoptive-parent' }, { layer: 'legal' })]
  const positions = new Map([
    ['A', { x: 120, y: 90 }], ['B', { x: 360, y: 90 }],
    ['C', { x: 120, y: 302 }], ['D', { x: 240, y: 302 }], ['E', { x: 360, y: 302 }],
  ])
  const paths = connectionPaths(records, positions, new Set(['A', 'B', 'E']), null, 212, 38)
  assert.equal(paths.filter(edge => edge.id.startsWith('bus:')).length, 1)
  assert.equal(paths.find(edge => edge.id === 'B:E:adoptive-parent').bond, 'legal-edge')
  assert.deepEqual(paths.filter(edge => edge.childId === 'E').map(edge => edge.parentIds), [['A'], ['B']])
})

test('a date projection respects partial dates and a disputed role stays in research', () => {
  const fields = { startsOn: '~2018', endsOn: '2020-02', status: 'ended' }
  assert.equal(activeOn(fields, '2017-12-31'), false)
  assert.equal(activeOn(fields, '2020-02-29'), true)
  assert.equal(activeOn(fields, '2020-03-01'), false)
  const disputed = record('candidate', 'child', { visibility: 'research', evidence: 'disputed' }, { layer: 'research', isParentage: false })
  assert.equal(displayedInLayer(disputed, 'research'), true)
  assert.equal(displayedInLayer(disputed, 'family'), false)
  assert.equal(siblingBasis('child', 'candidate', [disputed]), null)
})

test('coarse child residences are never mapped through coordinates or the city lookup', async () => {
  const archive = toExplorerArchive({
    connections: [], edges: [], nodes: [
      { id: 'child', type: 'person', position: { x: 0, y: 0 }, data: {
        name: 'Fixture', surname: '', yearOfBirth: '2018', yearOfDeath: null,
        locations: [{ id: 'coarse', city: 'Pretoria', countryCode: 'ZA', coarse: true, latitude: -25.7, longitude: 28.2, type: 'Current' }],
      } },
    ],
  })
  await withResidenceCoordinates(archive, () => assert.fail('The city lookup must not be called'))
  assert.equal(archive.places[0].coordinates, null)
})
