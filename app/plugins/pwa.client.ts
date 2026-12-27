// The site can be installed, and read without a network (public/sw.js).
export default defineNuxtPlugin((nuxt) => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  nuxt.hook('app:suspense:resolve', () => {
    onNuxtReady(() => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        /* Private windows can refuse it. */
      })
    })
  })
})
