import { computed, onBeforeUnmount, ref, watch, type Ref } from 'vue'

export interface OfficePage<T> {
  total: number
  items: T[]
}

export interface OfficeRole {
  id: string
  name: string
  isSystem: boolean
  isAssignable?: boolean
  permissions: string[]
}

export interface OfficeRoleCatalog {
  permissions: { key: string; label: string; description: string; assignable: boolean }[]
  roles: OfficeRole[]
}

export function officeError(error: unknown) {
  const data = (error as { data?: { message?: string; errors?: Record<string, string[]> } })?.data
  return data?.message || Object.values(data?.errors ?? {}).flat()[0] || 'The request could not be completed. Please try again.'
}

export function useOfficeList<T>(url: () => string, params: () => Record<string, string | undefined> = () => ({})) {
  const search = ref('')
  const page = ref(1)
  const take = 25
  const result = ref<OfficePage<T>>({ items: [], total: 0 }) as Ref<OfficePage<T>>
  const pending = ref(true)
  const error = ref('')
  const endpoint = computed(url)
  const query = computed(params)
  let activeRequest: AbortController | undefined

  async function reload() {
    activeRequest?.abort()
    const request = new AbortController()
    activeRequest = request
    pending.value = true
    error.value = ''
    try {
      const data = await $fetch<OfficePage<T>>(endpoint.value, {
        signal: request.signal,
        query: { ...query.value, search: search.value.trim(), skip: (page.value - 1) * take, take },
      })
      if (request.signal.aborted) return
      const lastPage = Math.max(1, Math.ceil(data.total / take))
      if (page.value > lastPage) page.value = lastPage
      else result.value = data
    } catch (failure) {
      if (!request.signal.aborted) error.value = officeError(failure)
    } finally {
      if (!request.signal.aborted) pending.value = false
    }
  }

  watch([endpoint, query, search], () => {
    page.value = 1
    void reload()
  }, { immediate: true })
  watch(page, reload)
  onBeforeUnmount(() => activeRequest?.abort())

  return { search, page, take, result, pending, error, reload }
}
