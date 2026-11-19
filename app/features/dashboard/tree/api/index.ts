// import { useQuery } from '@tanstack/vue-query'
// import useWretch from '~/composables/use-wretch'
// import type { TreeResponse, DashboardSummary} from './types'

// // export interface DashboardSummary {
// //   user: {
// //     id: string
// //     firstName: string
// //     lastName: string
// //     email: string
// //   }
// //   tree: {
// //     id: string
// //     name: string
// //     createdAt: string
// //     memberCount: number
// //     generationsCount: number
// //   } | null
// //   stats: {
// //     inYourTree: number
// //     memoriesCount: number
// //     pendingInvites: number
// //   }
// // }

// const useTree = () =>
//   useQuery({
//     queryKey: ['tree'],
//     queryFn: () => useWretch('base').url('/api/tree').get().json<TreeResponse>(),
//   })

// // const useDashboardSummary = () =>
// //   useQuery({
// //     queryKey: ['dashboardSummary'],
// //     queryFn: () =>
// //       useWretch('base')
// //         .url('/api/dashboard/summary')
// //         .get()
// //         .json<DashboardSummary>(),
// //     retry: false,
// //   })
// const useDashboardSummary = () =>
//   useQuery({
//     queryKey: ['dashboard', 'summary'],
//     queryFn: async (): Promise<DashboardSummary> => {
//       console.log('summary queryFn started')
//       const res = await fetch('https://localhost:44329/api/dashboard/summary', {
//         credentials: 'include',
//       })
//       console.log('summary status', res.status)
//       if (!res.ok) throw new Error(`HTTP ${res.status}`)
//       return (await res.json()) as DashboardSummary
//     },
//   })
// // const useDashboardSummary = () =>
// //   useQuery({
// //     queryKey: ['dashboard', 'summary'],
// //     queryFn: () =>
// //       useWretch('base').url('/api/dashboard/summary').get().json<DashboardSummary>(),
// //   })

// export const treeApiFactory = {
//   queries: {
//     useTree,
//     useDashboardSummary,
//   },
// }

// import { useQuery,useMutation, useQueryClient } from '@tanstack/vue-query'
// import useWretch from '~/composables/use-wretch'
// import type { TreeResponse, DashboardSummary, CreatePersonPayload} from './types'

// const useTree = () =>
//   useQuery({
//     queryKey: ['tree'],
//     queryFn: () => useWretch('base').url('/api/tree').get().json<TreeResponse>(),
//   })

// const useDashboardSummary = () =>
//   useQuery({
//     queryKey: ['dashboard', 'summary'],
//     queryFn: async (): Promise<DashboardSummary> => {
//       console.log('summary queryFn started')
//       const res = await fetch('https://localhost:44329/api/dashboard/summary', {
//         credentials: 'include',
//       })
//       console.log('summary status', res.status)
//       if (!res.ok) throw new Error(`HTTP ${res.status}`)
//       return (await res.json()) as DashboardSummary
//     },
//     enabled: import.meta.client,
//     retry: false,
//   })
//   const useAddPerson = () => {
//   const queryClient = useQueryClient()

//   return useMutation({
//     mutationFn: (payload: CreatePersonPayload) =>
//       useWretch('base')
//         .url('/api/tree/people')
//         .post(payload)
//         .json(),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
//       queryClient.invalidateQueries({ queryKey: ['tree'] })
//     },
//   })
// }

// export const treeApiFactory = { queries: { useTree, useDashboardSummary }, mutations: {useAddPerson},}



// import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
// import useWretch from '~/composables/use-wretch'
// import {computed, type Ref} from 'vue'
// import { type PersonDetail} from './types'

// import type {
//   TreeResponse,
//   DashboardSummary,
//   CreatePersonPayload,
//   AddPersonResponse,
//   PersonListItem,
//   UpdatePersonPayload
// } from './types'

// const useTree = () =>
//   useQuery({
//     queryKey: ['tree'],
//     queryFn: () => useWretch('base').url('/api/tree').get().json<TreeResponse>(),
//     enabled: import.meta.client,
//     retry: false,
//   })

// const useDashboardSummary = () =>
//   useQuery({
//     queryKey: ['dashboard', 'summary'],
//     queryFn: () =>
//       useWretch('base').url('/api/dashboard/summary').get().json<DashboardSummary>(),
//     enabled: import.meta.client,
//     retry: false,
//   })

// const useAddPerson = () => {
//   const queryClient = useQueryClient()

//   return useMutation({
//     mutationFn: (payload: CreatePersonPayload) =>
//       useWretch('base')
//         .url('/api/tree/people') 
//         .json(payload)
//         .post()
//         .json<AddPersonResponse>(),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
//       queryClient.invalidateQueries({ queryKey: ['tree'] })
//     },
//   })
// }
// const usePeople = () =>
//   useQuery({
//     queryKey: ['people'],
//     queryFn: () => useWretch('base').url('/api/tree/people').get().json<PersonListItem[]>(),
//     enabled: import.meta.client,
//     retry: false,
//   })

//   const usePerson = (id: Ref<string | null>) =>
//   useQuery({
//     queryKey: ['person', id],
//     queryFn: () =>
//       useWretch('base').url(`/api/tree/people/${id.value}`).get().json<PersonDetail>(),
//     enabled: computed(() => !!id.value && import.meta.client),
//     retry: false,
//   })

// const useUpdatePerson = () => {
//   const queryClient = useQueryClient()
//   return useMutation({
//     mutationFn: ({ id, ...body }: UpdatePersonPayload & { id: string }) =>
//       useWretch('base').url(`/api/tree/people/${id}`).json(body).put().json<PersonDetail>(),
//     onSuccess: (_data, vars) => {
//       queryClient.invalidateQueries({ queryKey: ['person', vars.id] })
//       queryClient.invalidateQueries({ queryKey: ['people'] })
//       queryClient.invalidateQueries({ queryKey: ['tree'] })
//       queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
//     },
//   })
// }
// export const treeApiFactory = {
//   queries: { useTree, useDashboardSummary , usePeople},
//   mutations: { useAddPerson },
// }

import { computed, type Ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import useWretch from '~/composables/use-wretch'
import type {
  TreeResponse,
  DashboardSummary,
  CreatePersonPayload,
  AddPersonResponse,
  PersonListItem,
  PersonDetail,
  UpdatePersonPayload,
} from './types'

const useTree = () =>
  useQuery({
    queryKey: ['tree'],
    queryFn: () => useWretch('base').url('/api/tree').get().json<TreeResponse>(),
    enabled: import.meta.client,
    retry: false,
  })

const useDashboardSummary = () =>
  useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () =>
      useWretch('base').url('/api/dashboard/summary').get().json<DashboardSummary>(),
    enabled: import.meta.client,
    retry: false,
  })

const usePeople = () =>
  useQuery({
    queryKey: ['people'],
    queryFn: () => useWretch('base').url('/api/tree/people').get().json<PersonListItem[]>(),
    enabled: import.meta.client,
    retry: false,
  })

const usePerson = (id: Ref<string | null>) =>
  useQuery({
    queryKey: ['person', id],
    queryFn: () =>
      useWretch('base').url(`/api/tree/people/${id.value}`).get().json<PersonDetail>(),
    enabled: computed(() => !!id.value && import.meta.client),
    retry: false,
  })

const useAddPerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreatePersonPayload) =>
      useWretch('base')
        .url('/api/tree/people')
        .json(payload)
        .post()
        .json<AddPersonResponse>(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
      queryClient.invalidateQueries({ queryKey: ['tree'] })
      queryClient.invalidateQueries({ queryKey: ['people'] })
    },
  })
}

const useUpdatePerson = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: UpdatePersonPayload & { id: string }) =>
      useWretch('base').url(`/api/tree/people/${id}`).json(body).put().json<PersonDetail>(),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ['person', vars.id] })
      queryClient.invalidateQueries({ queryKey: ['people'] })
      queryClient.invalidateQueries({ queryKey: ['tree'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'summary'] })
    },
  })
}

export const treeApiFactory = {
  queries: { useTree, useDashboardSummary, usePeople, usePerson },
  mutations: { useAddPerson, useUpdatePerson },
}