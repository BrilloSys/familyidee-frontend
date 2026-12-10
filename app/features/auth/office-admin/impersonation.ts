export const portalSessionEvent = 'familyidee-session-change'

async function changeImpersonation(path: string) {
  const { token } = await $fetch<{ token: string }>('/api/auth/impersonation/token')
  const { destination } = await $fetch<{ destination: string }>(path, {
    method: 'POST',
    headers: { RequestVerificationToken: token },
  })
  if (destination !== '/dashboard' && destination !== '/office-admin?section=users' && destination !== '/auth/login')
    throw new Error('The portal could not open the requested session.')
  reloadPortalSession(destination)
}

export function startImpersonation(accountId: string) {
  return changeImpersonation(`/api/office-admin/accounts/${encodeURIComponent(accountId)}/impersonation`)
}

export function stopImpersonation() {
  return changeImpersonation('/api/auth/impersonation/stop')
}

export function reloadPortalSession(destination: string) {
  try {
    window.localStorage.setItem(portalSessionEvent, crypto.randomUUID())
  } catch {
    // The current tab can still switch accounts when local storage is unavailable.
  }
  window.location.replace(destination)
}
