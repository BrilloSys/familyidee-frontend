import { useQuery } from '@tanstack/vue-query'

export interface OfficeAccess {
  user: { id: string; firstName: string; lastName: string; email: string }
  roles: string[]
  permissions: string[]
  isSuperAdmin: boolean
}

export function useOfficeAccess() {
  return useQuery({
    queryKey: ['office-access'],
    queryFn: () => $fetch<OfficeAccess>('/api/office-admin/access'),
    enabled: import.meta.client,
    retry: false,
  })
}
