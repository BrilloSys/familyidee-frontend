import type { ConnectionRecord } from './api/connections'

interface Point { x: number, y: number }
interface ParentLink {
  from: string
  to: string
  bond: string
  ids: string[]
}
interface Branch {
  key: string
  links: ParentLink[]
}

export interface ConnectionPath {
  id: string
  path: string
  kind: 'parent' | 'partner' | 'connection' | 'partner-stripe'
  bond?: string
  childId?: string
  parentIds?: string[]
  relationshipId?: string
  connectionIds?: string[]
  segment?: 'trunk' | 'bar' | 'drop'
}

interface RoutingOptions {
  rowHeight: number
  avatarRadius: number
  captionBottom: number
}

function connectionPattern(record: ConnectionRecord) {
  if (record.layer === 'research') return 'research-edge'
  if (record.fields.role === 'gestational') return 'gestational-edge'
  if (record.layer === 'legal') return 'legal-edge'
  if (record.layer === 'care') return 'care-edge'
  if (record.layer === 'cultural') return 'cultural-edge'
  return record.legacyBond === 'adopted' || record.legacyBond === 'maternal-name' ? record.legacyBond : ''
}

function grouped<T>(items: Iterable<T>, key: (item: T) => string) {
  const groups = new Map<string, T[]>()
  for (const item of items) {
    const id = key(item)
    const values = groups.get(id) ?? []
    values.push(item)
    groups.set(id, values)
  }
  return groups
}

const unique = (values: string[]) => [...new Set(values)].sort()
const present = (point?: Point): point is Point => !!point && Number.isFinite(point.x) && Number.isFinite(point.y)

function orthogonal(points: Point[]) {
  const start = points[0]!
  let result = `M ${start.x} ${start.y}`
  let previous = start
  for (const point of points.slice(1)) {
    if (previous.x !== point.x) result += ` H ${point.x}`
    if (previous.y !== point.y) result += ` V ${point.y}`
    previous = point
  }
  return points.some(point => point.x !== start.x || point.y !== start.y) ? result : ''
}

function makeBranches(links: ParentLink[], positions: ReadonlyMap<string, Point>): Branch[] {
  const point = (id: string) => positions.get(id)!
  const byChild = grouped(links, link => link.to)
  const byParentRow = grouped(links, link => JSON.stringify([link.from, point(link.to).y]))
  const candidates = [...byChild.values()].filter(parents => parents.length > 1 &&
    new Set(parents.map(link => link.from)).size === parents.length &&
    parents.every(link => link.bond === parents[0]!.bond && point(link.from).y === point(parents[0]!.from).y &&
      point(link.to).y > point(link.from).y))
  const byParentSet = grouped(candidates, parents => JSON.stringify([
    point(parents[0]!.to).y, parents[0]!.bond, unique(parents.map(link => link.from)),
  ]))
  const joined = new Set<ParentLink>()
  const branches: Branch[] = []
  for (const [key, childSets] of byParentSet) {
    const together = childSets.flat()
    const childRow = point(together[0]!.to).y
    const servedChildren = unique(together.map(link => link.to))
    // Each adult in a joint bus must have exactly the same children on this row.
    // Mixed parent sets use one branch per adult, including the common parent.
    const complete = unique(together.map(link => link.from)).every(parentId => {
      const recorded = byParentRow.get(JSON.stringify([parentId, childRow])) ?? []
      return recorded.length === servedChildren.length && recorded.every(link => together.includes(link))
    })
    if (!complete) continue
    for (const link of together) joined.add(link)
    branches.push({ key: 'joint:' + key, links: together })
  }
  for (const [key, group] of grouped(links.filter(link => !joined.has(link)), link =>
    JSON.stringify([link.from, point(link.to).y, link.bond]))) {
    branches.push({ key: 'parent:' + key, links: group })
  }
  return branches.sort((first, second) => first.key.localeCompare(second.key))
}

export function connectionPaths(records: ConnectionRecord[], positions: ReadonlyMap<string, Point>,
  { avatarRadius: radius, captionBottom, rowHeight }: RoutingOptions): ConnectionPath[] {
  const paths: ConnectionPath[] = []
  const point = (id: string) => positions.get(id)!
  const valid = records.filter(record => record.fromPersonId !== record.toPersonId &&
    present(positions.get(record.fromPersonId)) && present(positions.get(record.toPersonId)))
    .sort((first, second) => first.id.localeCompare(second.id))
  const parents: ParentLink[] = [...grouped(valid.filter(record => record.isParentage), record =>
    JSON.stringify([record.fromPersonId, record.toPersonId, connectionPattern(record)])).values()].map(group => ({
    from: group[0]!.fromPersonId, to: group[0]!.toPersonId, bond: connectionPattern(group[0]!),
    ids: unique(group.map(record => record.id)),
  }))
  const branches = makeBranches(parents, positions)
  const parentPorts = grouped(branches.flatMap(branch =>
    unique(branch.links.map(link => link.from)).map(id => ({ id, branch }))), entry => entry.id)
  const childPorts = grouped(branches.flatMap(branch =>
    unique(branch.links.map(link => link.to)).map(id => ({ id, branch }))), entry => entry.id)
  const byRow = grouped(branches, branch => String(point(branch.links[0]!.to).y))
  const nodes = [...positions.values()].filter(present)
  const leftLane = nodes.reduce((left, node) => Math.min(left, node.x), Infinity) - 90
  const rightLane = nodes.reduce((right, node) => Math.max(right, node.x), -Infinity) + 90

  function port(id: string, branch: Branch, ports: typeof parentPorts) {
    const entries = ports.get(id)!
    const index = entries.findIndex(entry => entry.branch === branch)
    const offset = (index - (entries.length - 1) / 2) * Math.min(12, radius / entries.length)
    return { x: point(id).x + offset, rim: Math.sqrt(radius ** 2 - offset ** 2) }
  }

  function emitParent(branch: Branch, segmentId: string, segment: NonNullable<ConnectionPath['segment']>,
    links: ParentLink[], points: Point[], childId?: string) {
    const path = orthogonal(points)
    if (!path) return
    const ids = unique(links.flatMap(link => link.ids))
    paths.push({
      id: `${branch.key}:${segmentId}`, kind: 'parent', path, segment,
      childId, parentIds: unique(links.map(link => link.from)), bond: links[0]!.bond,
      relationshipId: ids.length === 1 ? ids[0] : undefined, connectionIds: ids,
    })
  }

  function obstructed(x: number, fromY: number, toY: number) {
    return nodes.some(node => node.y - radius < Math.max(fromY, toY) &&
      node.y + captionBottom - 4 > Math.min(fromY, toY) && Math.abs(x - node.x) < 75)
  }

  for (const [row, rowBranches] of byRow) {
    const childY = Number(row)
    const top = childY - rowHeight + captionBottom + 8
    const bottom = childY - radius - 12
    for (const [lane, branch] of rowBranches.entries()) {
      const barY = top + Math.max(0, bottom - top) * (lane + 1) / (rowBranches.length + 1)
      const from = [...grouped(branch.links, link => link.from)].map(([id, links]) => ({
        id, links, x: port(id, branch, parentPorts).x,
      }))
      const to = [...grouped(branch.links, link => link.to)].map(([id, links]) => {
        const childPort = port(id, branch, childPorts)
        return { id, links, x: childPort.x, y: childY - childPort.rim }
      })
      if (from.length === 1 && to.length === 1 && from[0]!.x === to[0]!.x &&
        point(from[0]!.id).y + rowHeight === childY) {
        const start = { x: from[0]!.x, y: point(from[0]!.id).y + captionBottom }
        emitParent(branch, 'drop:' + to[0]!.id, 'drop', branch.links, [start, to[0]!], to[0]!.id)
        continue
      }

      const junction = (Math.min(...from.map(item => item.x)) + Math.max(...from.map(item => item.x))) / 2
      for (const adult of from) {
        const start = { x: adult.x, y: point(adult.id).y + captionBottom }
        if (start.y > barY || obstructed(start.x, start.y, barY)) {
          const outer = start.x < (leftLane + rightLane) / 2 ? leftLane : rightLane
          emitParent(branch, 'trunk:' + adult.id, 'trunk', adult.links, [
            start, { x: outer, y: start.y }, { x: outer, y: barY }, { x: adult.x, y: barY },
          ])
        } else {
          emitParent(branch, 'trunk:' + adult.id, 'trunk', adult.links, [start, { x: adult.x, y: barY }])
        }
      }

      // At each section of the bar, store only the assertions whose routes use it.
      // This keeps an unrelated child's drop neutral when inspecting a sibling pair.
      const xs = [...new Set([junction, ...from.map(adult => adult.x), ...to.map(child => child.x)])].sort((a, b) => a - b)
      const overlaps = (first: number, last: number, a: number, b: number) =>
        Math.min(first, last) <= a && b <= Math.max(first, last)
      for (let index = 1; index < xs.length; index++) {
        const a = xs[index - 1]!
        const b = xs[index]!
        const owners = [
          ...from.filter(adult => overlaps(adult.x, junction, a, b)).flatMap(adult => adult.links),
          ...to.filter(child => overlaps(child.x, junction, a, b)).flatMap(child => child.links),
        ]
        if (owners.length) emitParent(branch, 'bar:' + index, 'bar', owners, [{ x: a, y: barY }, { x: b, y: barY }])
      }
      for (const child of to)
        emitParent(branch, 'drop:' + child.id, 'drop', child.links, [{ x: child.x, y: barY }, child], child.id)
    }
  }

  const other = grouped(valid.filter(record => !record.isParentage &&
    !['sibling', 'step-sibling', 'address-term'].includes(record.fields.role)), record => {
    const endpoints = record.fields.role === 'partner'
      ? unique([record.fromPersonId, record.toPersonId]) : [record.fromPersonId, record.toPersonId]
    return JSON.stringify([endpoints, record.fields.role, connectionPattern(record), partnershipEnded(record)])
  })
  for (const [key, group] of other) {
    const record = group[0]!
    const from = point(record.fromPersonId)
    const to = point(record.toPersonId)
    const partner = record.fields.role === 'partner'
    const ended = partnershipEnded(record)
    let route: Point[]
    if (partner && from.y === to.y && Math.abs(from.x - to.x) > 2 * radius &&
      !nodes.some(node => node.y === from.y && node.x > Math.min(from.x, to.x) && node.x < Math.max(from.x, to.x))) {
      const direction = Math.sign(to.x - from.x)
      route = [{ x: from.x + direction * radius, y: from.y }, { x: to.x - direction * radius, y: to.y }]
    } else {
      const y = Math.min(from.y, to.y) - radius - 14
      const start = { x: from.x, y: from.y - radius }
      const end = { x: to.x, y: to.y - radius }
      const sameRow = from.y === to.y
      const outer = from.x < (leftLane + rightLane) / 2 ? leftLane : rightLane
      route = sameRow ? [start, { x: start.x, y }, { x: end.x, y }, end]
        : [start, { x: start.x, y: start.y - 14 }, { x: outer, y: start.y - 14 },
          { x: outer, y: end.y - 14 }, { x: end.x, y: end.y - 14 }, end]
    }
    const path = orthogonal(route)
    if (!path) continue
    const connectionIds = unique(group.map(item => item.id))
    paths.push({ id: key, kind: partner ? 'partner' : 'connection', path,
      bond: ended && partner ? 'past-partner' : connectionPattern(record),
      relationshipId: record.id, connectionIds })
    if (partner && !ended) paths.push({ id: 'stripe:' + key, kind: 'partner-stripe', path })
  }

  return paths
}

function partnershipEnded(record: ConnectionRecord) {
  return record.fields.role === 'partner' && ['separated', 'divorced', 'ended', 'widowed'].includes(record.fields.status ?? '')
}
