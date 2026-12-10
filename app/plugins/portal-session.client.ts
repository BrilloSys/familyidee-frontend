import { portalSessionEvent } from '~/features/auth/office-admin/impersonation'

export default defineNuxtPlugin(() => {
  function readVersion() {
    try {
      return window.localStorage.getItem(portalSessionEvent)
    } catch {
      return null
    }
  }

  const version = readVersion()
  window.addEventListener('storage', event => {
    if (event.key === portalSessionEvent && event.newValue !== version) window.location.reload()
  })
  window.addEventListener('pageshow', event => {
    if (event.persisted && readVersion() !== version) window.location.reload()
  })
})
