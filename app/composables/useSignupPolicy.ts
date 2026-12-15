import { useAsyncData } from '#app'

export interface SignupPolicy {
  version: string
  privacyUrl: string
  termsUrl: string
  usageUrl: string
}

export function useSignupPolicy() {
  return useAsyncData(
    'signup-policy',
    () => $fetch<{ policy: SignupPolicy | null }>('/api/auth/signup-policy'),
    { default: () => ({ policy: null }), server: false },
  )
}
