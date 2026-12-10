// import useWretch from "~/composables/use-wretch";
// import type { RegisterRequest, RegisterResponse } from "./types";
// import { type UseMutationOptions, useMutation } from "@tanstack/vue-query";

// const useRegister = (payload?: {
//   options?: UseMutationOptions<
//     RegisterResponse,
//     unknown,
//     RegisterRequest,
//     unknown
//   >;
// }) =>
//   useMutation({
//     mutationFn: async (payload: RegisterRequest): Promise<RegisterResponse> =>
//       await useWretch("local")
//         .url("/api/auth/register")
//         .json(payload)
//         .options({ credentials: "include" })
//         .post()
//         .json<RegisterResponse>()
//         .then((res) => res)
//         .catch((err) => {
//           throw err;
//         }),
//     ...payload?.options,
//   });
// const useMe = () =>
//   useQuery({
//     queryKey: ['me'],
//     queryFn: () => useWretch('base').url('/api/auth/me').get().json<UserDto>(),
//     enabled: import.meta.client,
//     retry: false,
//   })

// const useLogout = () => {
//   const queryClient = useQueryClient()
//   return useMutation({
//     mutationFn: () => useWretch('base').url('/api/auth/logout').post().res(),
//     // wipe cached data so the next account never sees the previous one's tree
//     onSettled: () => queryClient.clear(),
//   })
// }
// const mutations = { useRegister };

// export const authApiFactory = { mutations };



import useWretch from "~/composables/use-wretch";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/vue-query";
import type { RegisterRequest, RegisterResponse, UserDto } from "./types";
import { clearLeafDraft } from '~/features/onboarding/draft'

const useRegister = (payload?: {
  options?: UseMutationOptions<
    RegisterResponse,
    unknown,
    RegisterRequest,
    unknown
  >;
}) =>
  useMutation({
    mutationFn: async (payload: RegisterRequest): Promise<RegisterResponse> =>
      await useWretch("base")
        .url("/api/auth/register")
        .json(payload)
        .post()
        .json<RegisterResponse>(),
    ...payload?.options,
  });

const useMe = () =>
  useQuery({
    queryKey: ["me"],
    queryFn: () => useWretch("base").url("/api/auth/me").get().json<UserDto>(),
    enabled: import.meta.client,
    retry: false,
  });

const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => useWretch("base").url("/api/auth/logout").post().res(),
    // wipe cached data so the next account never sees the previous one's tree
    onSettled: () => {
      clearLeafDraft()
      queryClient.clear()
    },
  });
};

export const authApiFactory = {
  queries: { useMe },
  mutations: { useRegister, useLogout },
};
