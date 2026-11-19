import useWretch from "~/composables/use-wretch";
import { type UseMutationOptions, useMutation } from "@tanstack/vue-query";


export type RegisterRequest = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
};

export type UserDto = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
};

export type RegisterResponse = {
  success: boolean;
  data: UserDto & {
    accessToken?: string;
    refreshToken?: string;
    expiresAtUtc?: string;
    isVerified?: boolean;
    nextStep?: string;
    message?: string;
  };
  message: string;
  errors: {
    code: string;
    description: string;
  }[];
};


const useRegister = (payload?: {
  options?: UseMutationOptions<RegisterResponse, unknown, RegisterRequest, unknown>;
}) =>
  useMutation({
    mutationFn: async (req: RegisterRequest): Promise<RegisterResponse> =>
      await useWretch("local")
        .url("/api/auth/register")
        .json(req)
        .post()
        .json<RegisterResponse>(),
    ...payload?.options,
  });

const useLogin = (payload?: {
  options?: UseMutationOptions<RegisterResponse, unknown, any, unknown>;
}) =>
  useMutation({
    mutationFn: async (req: any): Promise<RegisterResponse> =>
      await useWretch("local")
        .url("/api/auth/login")
        .json(req)
        .post()
        .json<RegisterResponse>(),
    ...payload?.options,
  });

const mutations = { 
  useRegister, 
  useLogin 
};

export const authApiFactory = { mutations };