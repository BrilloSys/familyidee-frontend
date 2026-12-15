import countries from '../features/dashboard/tree/api/residence-countries.json' with { type: 'json' }

export interface ResidenceValue {
  type?: number
  city: string
  country: string
  region?: string | null
  countryCode?: string | null
  placeId?: number | null
  googlePlaceId?: string | null
  address?: string | null
  latitude?: number | null
  longitude?: number | null
}

type PlaceRow = [id: number, city: string, region: string, code: string, lat: number, lon: number, population: number, names: string[]]

export function placeNameKey(name: string) {
  return name.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[.'’]/g, '').replace(/[\s\p{Pd}]+/gu, ' ').trim()
}

const countryNames: Record<string, { name: string }> = countries
const aliases: Record<string, string> = {
  kzn: 'kwazulu natal', gp: 'gauteng', uk: 'united kingdom', rsa: 'south africa', usa: 'united states',
}

export function residenceLocality(value?: ResidenceValue | null) {
  return value ? [...new Set([value.city, value.region, value.country].map(part => part?.trim()).filter(Boolean))].join(', ') : ''
}

export function residenceLabel(value?: ResidenceValue | null) {
  if (!value) return ''
  return [value.address?.trim(), residenceLocality(value)].filter(Boolean).join(', ') ||
    (value.googlePlaceId ? 'Google Maps place' : '')
}

export function completeResidence(value: ResidenceValue | null) {
  return !value || !!(value.city?.trim() || value.address?.trim() || value.googlePlaceId)
}

export function placeSearchShard(query: string) {
  const [first, second] = [...placeNameKey(query.split(',')[0] ?? '')]
  return first && second ? (first.codePointAt(0)! * 31 + second.codePointAt(0)!) % 96 : null
}

export function matchPlaces(rows: PlaceRow[], query: string) {
  const [city, ...qualifiers] = query.split(',').map(placeNameKey)
  if (!city) return []
  const matches = rows.flatMap(row => {
    const [id, name, region, code, latitude, longitude, population, keys] = row
    const country = countryNames[code]?.name ?? code
    const context = placeNameKey([region, country, code].join(' '))
    if (qualifiers.some(part => part && !context.includes(aliases[part] ?? part))) return []
    if (!keys.some(key => key.startsWith(city))) return []

    const normalizedName = placeNameKey(name)
    const rank = normalizedName === city ? 0 : keys.includes(city) ? 1 : normalizedName.startsWith(city) ? 2 : 3
    return [{ place: { placeId: id, city: name, region, country, countryCode: code, latitude, longitude }, rank, population }]
  })
  matches.sort((a, b) => a.rank - b.rank || b.population - a.population || a.place.city.localeCompare(b.place.city))
  const seen = new Set<string>()
  return matches.flatMap(({ place }) => {
    const label = residenceLabel(place)
    if (seen.has(label)) return []
    seen.add(label)
    return [place]
  }).slice(0, 8)
}

const shards = new Map<number, Promise<PlaceRow[]>>()

export async function searchPlaces(query: string) {
  const shard = placeSearchShard(query)
  if (shard === null) return []

  let request = shards.get(shard)
  if (!request) {
    request = fetch(`/images/family-explorer/place-suggestions/${shard}.json.gz`)
      .then(response => {
        if (!response.ok || !response.body) throw new Error('Place index unavailable')
        const data = response.headers.get('Content-Encoding') === 'gzip' ? response :
          new Response(response.body.pipeThrough(new DecompressionStream('gzip')))
        return data.json() as Promise<PlaceRow[]>
      })
      .catch(error => { shards.delete(shard); throw error })
    shards.set(shard, request)
  }
  return matchPlaces(await request, query)
}
