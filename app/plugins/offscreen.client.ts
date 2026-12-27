// A drawing that nobody sees stands still. On a phone, the endless movements further down the home page took half of the processor while the top was being read.
export default defineNuxtPlugin((nuxt) => {
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute('data-off', !isIntersecting)
    },
    { rootMargin: '120px' },
  )
  const look = () => {
    seen.disconnect()
    for (const one of document.querySelectorAll('#main section, #main figure')) seen.observe(one)
  }
  nuxt.hook('app:mounted', () => onNuxtReady(look))
  nuxt.hook('page:finish', () => onNuxtReady(look))
})
