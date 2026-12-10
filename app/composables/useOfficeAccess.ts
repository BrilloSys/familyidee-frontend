import { useQuery } from '@tanstack/vue-query'
import type { Ref } from 'vue'

export interface OfficeAccess {
  user: { id: string; firstName: string; lastName: string; email: string }
  roles: string[]
  permissions: string[]
  isSuperAdmin: boolean
  isConsultant?: boolean
  canImpersonate?: boolean
  impersonation?: { expiresAt: string; readOnly: boolean } | null
}

export function useOfficeAccess(enabled?: Ref<boolean>) {
  return useQuery({
    queryKey: ['office-access'],
    queryFn: () => $fetch<OfficeAccess>('/api/office-admin/access'),
    enabled: computed(() => import.meta.client && (enabled?.value ?? true)),
    retry: false,
  })
}
