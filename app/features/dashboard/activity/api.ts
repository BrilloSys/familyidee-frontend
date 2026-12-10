import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

export interface ActivityItem {
  id: string
  type: string
  actorName: string
  message: string
  avatarUrl?: string | null
  createdAt: string
}

type TreeId = Ref<string | null | undefined>
const pageSize = 20

function fetchActivity(treeId: string | null | undefined, take: number, skip: number, signal: AbortSignal) {
  if (!treeId) return Promise.resolve([])
  return $fetch<ActivityItem[]>('/api/activity', { query: { treeId, take, skip }, signal })
}

export function useActivityFeed(treeId: TreeId) {
  return useInfiniteQuery({
    queryKey: computed(() => ['activity', treeId.value, 'feed'] as const),
    enabled: computed(() => import.meta.client && !!treeId.value),
    initialPageParam: 0,
    queryFn: ({ queryKey: [, id], pageParam, signal }) => fetchActivity(id, pageSize, pageParam, signal),
    getNextPageParam: (page, pages) => page.length === pageSize ? pages.length * pageSize : undefined,
  })
}

export function useRecentActivity(treeId: TreeId) {
  return useQuery({
    queryKey: computed(() => ['activity', treeId.value, 'recent'] as const),
    enabled: computed(() => import.meta.client && !!treeId.value),
    queryFn: ({ queryKey: [, id], signal }) => fetchActivity(id, 3, 0, signal),
  })
}

export function useAddActivity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: { treeId: string; type: string; message: string }) =>
      $fetch<ActivityItem>('/api/activity', { method: 'POST', body }),
    onSuccess: (_entry, { treeId }) => queryClient.invalidateQueries({ queryKey: ['activity', treeId] }),
  })
}
