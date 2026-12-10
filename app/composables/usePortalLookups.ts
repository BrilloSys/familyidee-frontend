import { useQuery } from '@tanstack/vue-query'

export interface LookupChoice<Value extends string = string> {
  value: Value
  label: string
}

export function usePortalLookups() {
  return useQuery({
    queryKey: ['portal-lookups'],
    queryFn: () => $fetch<Record<string, LookupChoice[]>>('/api/lookups'),
    staleTime: 60_000,
    enabled: import.meta.client,
    retry: false,
  })
}

export function useLookupOptions<Value extends string>(
  group: string, fallback: readonly (Value | LookupChoice<Value>)[] = [],
) {
  const { data } = usePortalLookups()
  return computed<LookupChoice<Value>[]>(() => {
    const choices = data.value?.[group] as LookupChoice<Value>[] | undefined
    return choices ?? fallback.map(option => typeof option === 'string' ? { value: option, label: option } : option)
  })
}
