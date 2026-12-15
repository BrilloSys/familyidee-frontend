export interface GooglePlace {
  id?: string
  location?: { lat: () => number, lng: () => number }
}

interface GoogleMapsWindow extends Window {
  google?: { maps?: { importLibrary?: (name: string) => Promise<unknown> } }
}

let placesLibrary: Promise<unknown> | undefined
let attempt = 0

export function loadGooglePlaces(apiKey: string) {
  if (placesLibrary) return placesLibrary
  const browser = window as GoogleMapsWindow
  const ready = browser.google?.maps?.importLibrary
    ? Promise.resolve()
    : new Promise<void>((resolve, reject) => {
        const callback = `familyIdeeGooglePlacesReady${++attempt}`
        const script = document.createElement('script')
        const params = new URLSearchParams({ key: apiKey, callback, v: 'weekly', loading: 'async' })
        const finish = (error?: Error) => {
          clearTimeout(timeout)
          Reflect.deleteProperty(browser, callback)
          if (error) {
            script.remove()
            reject(error)
          } else resolve()
        }
        const timeout = window.setTimeout(() => finish(new Error('Google Maps timed out')), 15000)
        Reflect.set(browser, callback, () => finish())
        script.async = true
        script.src = `https://maps.googleapis.com/maps/api/js?${params}`
        script.addEventListener('error', () => finish(new Error('Google Maps could not load')), { once: true })
        document.head.append(script)
      })
  placesLibrary = ready.then(() => {
    const maps = browser.google?.maps
    if (!maps?.importLibrary) throw new Error('Google Maps is unavailable')
    return maps.importLibrary('places')
  }).catch(error => {
    placesLibrary = undefined
    throw error
  })
  return placesLibrary
}

export function googlePlaceCoordinates(placeId: string, place?: GooglePlace) {
  if (place?.id !== placeId || !place.location) return null
  const lat = place.location.lat()
  const lon = place.location.lng()
  return Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180
    ? { lat, lon } : null
}
