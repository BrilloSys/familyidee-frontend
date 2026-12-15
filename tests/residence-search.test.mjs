import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { completeResidence, matchPlaces, placeSearchShard, residenceLabel, residenceLocality } from '../app/utils/residenceSearch.ts'
import { toExplorerArchive } from '../app/features/dashboard/tree/api/explorer.ts'

async function search(query) {
  const shard = placeSearchShard(query)
  assert.notEqual(shard, null)
  const data = await readFile(new URL(`../public/images/family-explorer/place-suggestions/${shard}.json.gz`, import.meta.url))
  return matchPlaces(JSON.parse(gunzipSync(data)), query)
}

test('autocomplete returns a canonical place for common aliases and qualified searches', async () => {
  const [capeTown] = await search('capetown, Western Cape')
  assert.equal(residenceLabel(capeTown), 'Cape Town, Western Cape, South Africa')
  assert.ok(capeTown.placeId)
  const [joburg] = await search('Joburg, RSA')
  assert.equal(joburg.city, 'Johannesburg')
  const [filabusi] = await search('Filabusi')
  assert.equal(filabusi.country, 'Zimbabwe')
})

test('same-name cities in different regions retain distinct Earth view markers', async () => {
  const [illinois] = await search('Springfield, Illinois')
  const [massachusetts] = await search('Springfield, Massachusetts')
  assert.notEqual(illinois.placeId, massachusetts.placeId)
  const tree = toExplorerArchive({ nodes: [illinois, massachusetts, illinois].map((place, index) => ({
    id: String(index), position: { x: 0, y: 0 }, data: { name: 'Member', locations: [{ ...place, type: 1 }] },
  })), edges: [] })
  assert.equal(tree.places.length, 2)
  assert.deepEqual(tree.places.map(place => place.region), ['Illinois', 'Massachusetts'])
  assert.equal(tree.people[0].residences[0].placeId, tree.people[2].residences[0].placeId)
})

test('an address or a Google place reference is sufficient to save a residence', () => {
  const blank = { city: '', country: '' }
  const google = { ...blank, googlePlaceId: 'fixture-place-id' }
  const address = { ...blank, city: 'Pretoria', address: '  Family address  ' }
  assert.equal(completeResidence(blank), false)
  assert.equal(completeResidence(google), true)
  assert.equal(completeResidence({ ...blank, address: 'Family address' }), true)
  assert.equal(residenceLabel(google), 'Google Maps place')
  assert.equal(residenceLabel(address), 'Family address, Pretoria')
  assert.equal(residenceLocality(address), 'Pretoria')
})
