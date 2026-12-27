export default defineNuxtPlugin((nuxt) => {
  let ready = false
  // After every async part is hydrated, so that the page first matches what the server sent.
  nuxt.hook('app:suspense:resolve', () => {
    if (ready) return
    ready = true
    const { look, set } = useLook()
    try {
      look.value = { ...defaultLook, ...cleanLook(JSON.parse(localStorage.getItem(LOOK_KEY) ?? '{}')) }
    } catch {
      /* The default look stays. */
    }
    if (look.value.real) look.value.hour = hourNow()
    applyLook(look.value, document.documentElement)
    setInterval(() => {
      if (look.value.real && !document.hidden) set({ hour: hourNow(), real: true })
    }, 60000)
  })
})
