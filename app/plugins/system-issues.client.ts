export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const sent = new Set<string>()

  function report(error: unknown) {
    const page = String(router.currentRoute.value.name ?? 'unknown').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100)
    const name = error instanceof Error ? error.name : 'Error'
    const errorType = /^[a-zA-Z]{1,25}$/.test(name) ? name : 'Error'
    const key = page + '/' + errorType
    if (sent.has(key) || sent.size >= 12) return
    sent.add(key)
    void fetch('/api/system/browser-errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ page, errorType }),
    }).catch(() => {})
  }

  nuxtApp.hook('vue:error', report)
  window.addEventListener('unhandledrejection', event => report(event.reason))
  window.addEventListener('error', event => report(event.error))
})
