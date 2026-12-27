export default defineNuxtPlugin(() => {
  if (!('serviceWorker' in navigator)) {
    return
  }

  if (import.meta.dev) {
    navigator.serviceWorker
      .getRegistrations()
      .then((registrations) =>
        Promise.all(registrations.map((registration) => registration.unregister()))
      )
      .catch(() => {})
    if ('caches' in window) {
      caches
        .keys()
        .then((names) =>
          Promise.all(
            names.filter((name) => name.startsWith('mathe-')).map((name) => caches.delete(name))
          )
        )
        .catch(() => {})
    }
    return
  }

  navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
    console.warn('Could not register the question bank service worker:', error)
  })
})
