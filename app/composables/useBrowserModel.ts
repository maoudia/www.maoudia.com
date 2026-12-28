/** The model inside the browser: there, to download, or not at all. */
export function useBrowserModel() {
  const { lang } = useSite()
  const state = ref<Awaited<ReturnType<typeof modelState>>>('unavailable')
  const waiting = ref(false)
  /** The part that is downloaded, 0 to 1. */
  const share = ref(0)

  const session = () => openModel(lang.value)
  async function check() {
    state.value = await modelState(lang.value)
  }
  /** Chrome may have to download its model, so this starts from a click. Nothing when it fails. */
  async function download() {
    waiting.value = true
    try {
      const opened = await openModel(lang.value, (value) => {
        share.value = value
      })
      state.value = 'available'
      return opened
    } catch {
      state.value = 'unavailable'
      return undefined
    } finally {
      waiting.value = false
    }
  }
  return { state, waiting, share, session, check, download }
}
