import type { RouteMeta } from 'vue-router'
import type { ExplorerView, TreeMode } from './api/types'

export const dashboardTreeMeta = {
  layout: 'dashboard',
  name: 'dashboardTree',
  title: 'Family Explorer',
  path: '/tree',
  explorerWorkspace: true,
} as const satisfies RouteMeta

export const treeModes = [
  { id: 'linked', icon: 'split', label: 'Linked view' },
  { id: 'tree', icon: 'tree', label: 'Family tree' },
  { id: 'earth', icon: 'globe', label: 'Earth view' },
] as const satisfies ReadonlyArray<{ id: TreeMode; icon: string; label: string }>

export const explorerViews = [
  { id: 'linked', icon: 'split', label: 'Linked explorer' },
  { id: 'atlas', icon: 'globe', label: 'Family atlas' },
  { id: 'register', icon: 'book', label: 'Generation register' },
] as const satisfies ReadonlyArray<{ id: ExplorerView; icon: string; label: string }>

export function isTreeMode(value: unknown): value is TreeMode {
  return treeModes.some(mode => mode.id === value)
}
