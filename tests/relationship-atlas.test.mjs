import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activeOn, displayedInLayer, NEW_PERSON, sharedSiblingParents, siblingBasis } from '../app/features/dashboard/tree/api/connections.ts'
import { connectionPaths } from '../app/features/dashboard/tree/connectionPaths.ts'
import { toExplorerArchive, withResidenceCoordinates } from '../app/features/dashboard/tree/api/explorer.ts'

const record = (from, to, fields = {}, attributes = {}) => ({
  id: [from, to, fields.role ?? 'biological-parent'].join(':'),
  fromPersonId: from, toPersonId: to,
  fields: { role: 'biological-parent', evidence: 'supported', visibility: 'family', side: 'neutral', ...fields },
  isParentage: true, layer: 'origins', ...attributes,
})

const relationship = (from, to, role, fields = {}, attributes = {}) =>
  record(from, to, { role, ...fields }, { isParentage: false, layer: 'family', ...attributes })
const options = { rowHeight: 212, avatarRadius: 38, captionBottom: 92 }
const participantParents = (paths, child) => [...new Set(paths.filter(path => path.childId === child).flatMap(path => path.parentIds))].sort()

const fixturePositions = new Map([
  ['miriam', { x: 315, y: 87 }], ['Edward', { x: 467, y: 87 }], ['Doris', { x: 747, y: 87 }],
  ['Frank', { x: 187, y: 299 }], ['Oliver', { x: 377, y: 299 }], ['Candy', { x: 605, y: 299 }], ['Fidel', { x: 833, y: 299 }],
  ['Wezi', { x: 187, y: 511 }],
])
const fixtureParents = [record('miriam', 'Frank', { role: 'parent' }), record('miriam', 'Oliver', { role: 'parent' }),
  record('miriam', 'Candy', { role: 'parent' }), record('Doris', 'Fidel', { role: 'parent' }), record('Frank', 'Wezi', { role: 'parent' })]
const partnerships = [relationship('miriam', 'Edward', 'partner'), relationship('Candy', 'Fidel', 'partner')]
const sibling = relationship('Frank', 'Candy', 'sibling', { evidence: 'reported' })

test('the screenshot fixture draws one shared trunk, three drops, two partnerships and the recorded child branch', () => {
  const facts = [...fixtureParents, ...partnerships]
  const geometry = connectionPaths(facts, fixturePositions, options)
  const branch = geometry.filter(path => path.parentIds?.includes('miriam'))
  assert.equal(branch.filter(path => path.segment === 'trunk').length, 1)
  assert.deepEqual(branch.filter(path => path.segment === 'drop').map(path => path.childId).sort(), ['Candy', 'Frank', 'Oliver'])
  const bar = branch.filter(path => path.segment === 'bar')
  assert.equal(bar.length, 3)
  assert.equal(new Set(bar.map(path => path.path.split(' ')[2])).size, 1)
  assert.equal(geometry.filter(path => path.kind === 'partner').length, 2)
  assert(geometry.filter(path => path.kind === 'partner').every(path => /^M [\d.]+ [\d.]+ H [\d.]+$/.test(path.path)))
  assert.deepEqual(participantParents(geometry, 'Fidel'), ['Doris'])
  assert.deepEqual(participantParents(geometry, 'Wezi'), ['Frank'])
  assert.equal(geometry.find(path => path.childId === 'Wezi').path, 'M 187 391 V 473')

  const reciprocal = relationship('Candy', 'Frank', 'sibling', { source: 'Independent fixture report' })
  const repeated = { ...sibling, id: 'sibling-second-report', fields: { ...sibling.fields, evidence: 'supported' } }
  const withSiblings = [...facts, sibling, reciprocal, repeated]
  assert.deepEqual(connectionPaths(withSiblings, fixturePositions, options), geometry)
  assert.deepEqual(connectionPaths(withSiblings.toReversed(), fixturePositions, options), geometry)
  assert.deepEqual(sharedSiblingParents(sibling, withSiblings), [{
    personId: 'miriam', fromConnectionIds: ['miriam:Frank:parent'], toConnectionIds: ['miriam:Candy:parent'],
  }])
  assert.equal(sharedSiblingParents(reciprocal, withSiblings)[0].fromConnectionIds[0], 'miriam:Candy:parent')
  assert.equal(reciprocal.fields.source, 'Independent fixture report')
  assert.equal(repeated.fields.evidence, 'supported')
})

test('switching the inspected assertion highlights the matching structural segments and leaves the geometry unchanged', () => {
  const second = relationship('Frank', 'Oliver', 'sibling')
  const records = [...fixtureParents, ...partnerships, sibling, second]
  const paths = connectionPaths(records, fixturePositions, options)
  for (let i = 0; i < 10; i++) {
    const chosen = i % 2 ? second : sibling
    const owningIds = new Set(sharedSiblingParents(chosen, records).flatMap(parent =>
      [...parent.fromConnectionIds, ...parent.toConnectionIds]))
    const active = paths.filter(path => path.connectionIds?.some(id => owningIds.has(id)))
    assert(active.some(path => path.segment === 'trunk'))
    assert.deepEqual(active.flatMap(path => path.childId ? [path.childId] : []).sort(),
      [chosen.fromPersonId, chosen.toPersonId].sort())
  }
  assert.deepEqual(connectionPaths(records, fixturePositions, options), paths)
  assert.equal(records.filter(row => row.fields.role === 'sibling').length, 2)
  assert(!records.some(row => row.fromPersonId === 'Candy' && row.toPersonId === 'Oliver'))
  const withoutCandyParent = records.filter(row => row.id !== 'miriam:Candy:parent')
  assert.deepEqual(sharedSiblingParents(sibling, withoutCandyParent), [])
  assert(withoutCandyParent.includes(sibling))
})

test('each half-sibling retains their own parents whichever recorded parent they share', () => {
  const positions = new Map([
    ['Sipho', { x: 100, y: 90 }], ['Nandi', { x: 350, y: 90 }], ['Daniel', { x: 600, y: 90 }],
    ['Lebo', { x: 240, y: 302 }], ['Maya', { x: 480, y: 302 }],
  ])
  for (const side of ['maternal', 'paternal']) {
    const records = [record('Nandi', 'Lebo', { side }), record('Sipho', 'Lebo'),
      record('Nandi', 'Maya', { side }), record('Daniel', 'Maya')]
    const paths = connectionPaths(records, positions, options)
    assert.deepEqual(participantParents(paths, 'Lebo'), ['Nandi', 'Sipho'])
    assert.deepEqual(participantParents(paths, 'Maya'), ['Daniel', 'Nandi'])
    assert.equal(paths.filter(edge => edge.segment === 'trunk' && edge.parentIds.includes('Nandi')).length, 1)
    assert.equal(paths.some(edge => edge.kind === 'partner'), false)
    assert.equal(siblingBasis('Lebo', 'Maya', records), 'Biological half-siblings')
    assert.equal(siblingBasis('Lebo', 'Maya', records.slice(0, 3)), 'Shared parent recorded')
  }
})

test('identical parent sets share a bus while adoptive and biological roles keep different patterns', () => {
  const records = [record('A', 'C'), record('B', 'C'), record('A', 'D'), record('B', 'D'),
    record('A', 'E'), record('B', 'E', { role: 'adoptive-parent' }, { layer: 'legal' })]
  const positions = new Map([
    ['A', { x: 120, y: 90 }], ['B', { x: 360, y: 90 }],
    ['C', { x: 120, y: 302 }], ['D', { x: 240, y: 302 }], ['E', { x: 360, y: 302 }],
  ])
  const joint = connectionPaths(records.slice(0, 4), positions, options)
  assert.equal(joint.filter(edge => edge.id.startsWith('joint:') && edge.segment === 'drop').length, 2)
  assert.deepEqual(participantParents(joint, 'C'), ['A', 'B'])
  const paths = connectionPaths(records, positions, options)
  assert.equal(paths.filter(edge => edge.id.startsWith('joint:')).length, 0)
  assert.equal(paths.find(edge => edge.childId === 'E' && edge.connectionIds.includes('B:E:adoptive-parent')).bond, 'legal-edge')
  assert.deepEqual(paths.filter(edge => edge.childId === 'E').map(edge => edge.parentIds), [['A'], ['B']])
})

test('unknown IDs and restricted, inactive or incompatible parent roles cannot support a sibling claim', () => {
  const adoptive = ['Frank', 'Candy'].map(name => record('miriam', name, { role: 'adoptive-parent' }, { layer: 'legal' }))
  const blood = { ...sibling, legacyBond: 'blood' }
  assert.deepEqual(sharedSiblingParents(blood, adoptive), [])
  assert.equal(sharedSiblingParents(sibling, adoptive)[0].personId, 'miriam')
  for (const id of [null, '', NEW_PERSON]) {
    assert.deepEqual(sharedSiblingParents(sibling, ['Frank', 'Candy'].map(name => record(id, name))), [])
  }
  const visible = fixtureParents.filter(row => row.toPersonId !== 'Candy')
  const authorised = { ...sibling, sharedParents: sharedSiblingParents(sibling, fixtureParents) }
  assert.deepEqual(sharedSiblingParents(authorised, visible), [])
  assert.deepEqual(sharedSiblingParents({ ...authorised, sharedParents: [] }, fixtureParents), [])
  assert.deepEqual(sharedSiblingParents(authorised, fixtureParents.map(row => row.toPersonId === 'Candy'
    ? { ...row, fields: { ...row.fields, endsOn: '2009' } } : row), '2010-01-01'), [])
  const records = [...fixtureParents,
    relationship('miriam', 'Frank', 'step-parent', {}, { layer: 'care' }),
    relationship('miriam', 'Frank', 'chosen-family', {}, { layer: 'cultural' }),
    relationship('Candy', 'Frank', 'step-sibling', {}, { layer: 'care' }),
  ]
  const paths = connectionPaths(records, fixturePositions, options)
  assert.equal(paths.filter(path => path.bond === 'care-edge').length, 1)
  assert.equal(paths.filter(path => path.bond === 'cultural-edge').length, 1)
  assert.deepEqual(sharedSiblingParents(records.at(-1), records), [])
})

test('all routes use finite orthogonal ports outside the avatar and caption bounds', () => {
  const reversed = relationship('Fidel', 'Candy', 'partner')
  const equivalent = { ...fixtureParents[0], id: 'same-route-separate-assertion' }
  const paths = connectionPaths([...fixtureParents, ...partnerships, reversed, equivalent], fixturePositions, options)
  assert.equal(paths.filter(path => path.kind === 'partner').length, 2)
  assert.equal(paths.filter(path => path.kind === 'partner-stripe').length, 2)
  const frank = paths.find(path => path.childId === 'Frank')
  assert.deepEqual(frank.connectionIds, ['miriam:Frank:parent', 'same-route-separate-assertion'])
  const keys = paths.map(path => path.id)
  assert.equal(new Set(keys).size, keys.length)
  for (const path of paths) {
    const tokens = path.path.split(' ')
    assert.equal(tokens.shift(), 'M')
    let point = { x: Number(tokens.shift()), y: Number(tokens.shift()) }
    while (tokens.length) {
      const axis = tokens.shift()
      const next = Number(tokens.shift())
      assert(['H', 'V'].includes(axis))
      assert([point.x, point.y, next].every(Number.isFinite))
      const end = axis === 'H' ? { ...point, x: next } : { ...point, y: next }
      assert.notDeepEqual(end, point)
      for (const node of fixturePositions.values()) {
        const overlapsX = Math.min(point.x, end.x) < node.x + options.avatarRadius &&
          Math.max(point.x, end.x) > node.x - options.avatarRadius
        const overlapsY = Math.min(point.y, end.y) < node.y + options.captionBottom &&
          Math.max(point.y, end.y) > node.y - options.avatarRadius
        assert(!(overlapsX && overlapsY), `${path.id} crosses a node or caption`)
      }
      point = end
    }
  }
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
