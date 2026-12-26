export default defineNuxtPlugin((nuxt) => {
  let ready = false
  // After every async part is hydrated, so that the page first matches what the server sent.
  nuxt.hook('app:suspense:resolve', () => {
    if (ready) return
    ready = true
    const { look } = useLook()
    try { look.value = { ...defaultLook, ...cleanLook(JSON.parse(localStorage.getItem(LOOK_KEY) ?? '{}')) } } catch { /* The default look stays. */ }
    applyLook(look.value, document.documentElement)
  })
})
