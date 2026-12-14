import type { ConnectionRecord } from './api/connections'

interface Point { x: number, y: number }
export interface ConnectionPath {
  id: string
  path: string
  kind: 'parent' | 'partner' | 'connection' | 'partner-stripe'
  bond?: string
  active: boolean
  childId?: string
  parentIds?: string[]
  relationshipId?: string
  connectionIds?: string[]
}

function connectionPattern(connection: ConnectionRecord) {
  if (connection.layer === 'research') return 'research-edge'
  if (connection.fields.role === 'gestational') return 'gestational-edge'
  if (connection.layer === 'legal') return 'legal-edge'
  if (connection.layer === 'care') return 'care-edge'
  if (connection.layer === 'cultural') return 'cultural-edge'
  return ''
}

export function connectionPaths(
  records: ConnectionRecord[], positions: ReadonlyMap<string, Point>, ancestors: ReadonlySet<string>,
  selectedId: string | null, rowHeight: number, avatarRadius: number,
): ConnectionPath[] {
  const paths: ConnectionPath[] = []
  const groups = new Map<string, ConnectionRecord[]>()
  const other: ConnectionRecord[] = []
  for (const record of records) {
    if (!positions.has(record.fromPersonId) || !positions.has(record.toPersonId)) continue
    if (record.isParentage && record.fields.role !== 'genetic-parent') {
      const parents = groups.get(record.toPersonId) ?? []
      parents.push(record)
      groups.set(record.toPersonId, parents)
    } else {
      other.push(record)
    }
  }

  const buses = new Map<string, { parents: ConnectionRecord[], children: ConnectionRecord[][] }>()
  for (const [child, parents] of groups) {
    const parentRows = new Set(parents.map(record => positions.get(record.fromPersonId)!.y))
    const roles = new Set(parents.map(record => record.fields.role))
    const childRow = positions.get(child)!.y
    const canUseBus = parents.length > 1 && roles.size === 1 && parentRows.size === 1 &&
      [...parentRows][0]! < childRow && new Set(parents.map(record => record.fromPersonId)).size === parents.length
    if (canUseBus) {
      const signature = JSON.stringify([childRow, [...parents].sort((a, b) => a.fromPersonId.localeCompare(b.fromPersonId))
        .map(record => [record.fromPersonId, record.fields.role, record.fields.visibility, record.fields.evidence])])
      const bus = buses.get(signature) ?? { parents, children: [] }
      bus.children.push(parents)
      buses.set(signature, bus)
    } else {
      parents.forEach((record, index) => paths.push(singleParent(record, index)))
    }
  }

  const lanesByRow = new Map<number, number>()
  for (const { parents, children } of buses.values()) {
    const source = parents.map(record => positions.get(record.fromPersonId)!).sort((a, b) => a.x - b.x)
    const first = source[0]!
    const last = source.at(-1)!
    const child = positions.get(children[0]![0]!.toPersonId)!
    const lane = lanesByRow.get(first.y) ?? 0
    lanesByRow.set(first.y, lane + 1)
    const rail = first.y + 104 + lane % 4 * 13
    // The rail only joins these recorded parents. Each child retains its own exact role IDs.
    const parentIds = parents.map(record => record.fromPersonId)
    const midpoint = (first.x + last.x) / 2
    const stems = source.map(point => `M ${point.x} ${point.y + 85} V ${rail}`).join(' ')
    const highlight = parentIds.every(id => ancestors.has(id)) && children.some(group => ancestors.has(group[0]!.toPersonId))
    paths.push({
      id: 'bus:' + parents.map(record => record.id).join(':'),
      path: `${stems} M ${first.x} ${rail} H ${last.x}`,
      kind: 'parent', parentIds, active: highlight,
      bond: connectionPattern(parents[0]!),
      connectionIds: children.flatMap(group => group.map(record => record.id)),
    })
    const stemY = child.y - Math.round(rowHeight * .31)
    for (const group of children) {
      const childId = group[0]!.toPersonId
      const target = positions.get(childId)!
      paths.push({
        id: 'child:' + childId + ':' + parents[0]!.id,
        path: `M ${midpoint} ${rail} V ${stemY} H ${target.x} V ${target.y - avatarRadius}`,
        kind: 'parent', childId, parentIds, active: ancestors.has(childId),
        bond: connectionPattern(parents[0]!), connectionIds: group.map(record => record.id),
      })
    }
  }

  for (const [index, record] of other.entries()) {
    if (record.fields.role === 'address-term') continue
    const from = positions.get(record.fromPersonId)!
    const to = positions.get(record.toPersonId)!
    const partner = record.fields.role === 'partner'
    const isHistory = ['separated', 'divorced', 'ended', 'widowed'].includes(record.fields.status ?? '')
    const level = from.y + index % 4 * 12 + (partner ? 0 : 92)
    const target = to.y + (partner ? 0 : 92)
    const middle = (from.x + to.x) / 2 + (!partner && from.x === to.x ? avatarRadius * 1.6 : 0)
    const path = level === target ? `M ${from.x} ${level} H ${to.x}`
      : `M ${from.x} ${level} H ${middle} V ${target} H ${to.x}`
    const active = record.id === selectedId
    paths.push({ id: record.id, kind: partner ? 'partner' : 'connection', path, active,
      bond: isHistory && partner ? 'past-partner' : connectionPattern(record),
      relationshipId: record.id, connectionIds: [record.id] })
    if (partner && !isHistory)
      paths.push({ id: 'stripe:' + record.id, kind: 'partner-stripe', path, active })
  }

  return paths.sort((a, b) => Number(a.active) - Number(b.active))

  function singleParent(record: ConnectionRecord, lane: number): ConnectionPath {
    const from = positions.get(record.fromPersonId)!
    const to = positions.get(record.toPersonId)!
    const offset = lane % 5 * 10 - (lane ? 20 : 0)
    const startX = from.x + offset
    const endX = to.x + offset
    const down = to.y > from.y
    const start = from.y + (down || from.y === to.y ? 85 : -avatarRadius)
    const end = to.y + (down ? -avatarRadius : 85)
    const elbow = from.y === to.y ? start + 24 + lane * 9
      : down ? Math.max(start + 8, end - 29 - lane * 9) : Math.min(start - 8, end + 29 + lane * 9)
    return {
      id: record.id, kind: 'parent', path: `M ${startX} ${start} V ${elbow} H ${endX} V ${end}`,
      childId: record.toPersonId, parentIds: [record.fromPersonId],
      active: ancestors.has(record.fromPersonId) && ancestors.has(record.toPersonId) || record.id === selectedId,
      bond: connectionPattern(record), relationshipId: record.id, connectionIds: [record.id],
    }
  }
}
