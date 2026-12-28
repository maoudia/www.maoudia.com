const SEEN_KEY = 'guide'

/** One remark per page and per visit. `isBusy` says when, at the last moment, something else holds the assistant. */
export function useGuideRemark({ shy, asleep, open, tip }: GuideFlags, isBusy: () => boolean) {
  const { t } = useSite()
  const route = useRoute()
  let timers: ReturnType<typeof setTimeout>[] = []

  const isQuiet = () => shy.value || asleep.value || open.value
  function say(text: string, slug: string, seen: string[]) {
    if (isQuiet() || isBusy()) return
    tip.value = text
    saveText(SEEN_KEY, JSON.stringify([...seen, slug]), 'sessionStorage')
    timers.push(
      setTimeout(() => {
        tip.value = ''
      }, 8000),
    )
  }
  function remark() {
    timers.forEach(clearTimeout)
    timers = []
    tip.value = ''
    const slug = route.path.replace(/^\/fr(?=\/)/, '').split('/')[1] ?? ''
    const { tips, hello } = t.value.guide
    const text = slug ? tips[slug] : hello
    const seen = (savedJson(SEEN_KEY, 'sessionStorage') ?? []) as string[]
    // On a phone the remark would cover what a person is reading.
    if (!text || isQuiet() || seen.includes(slug) || innerWidth < 640) return
    timers.push(setTimeout(() => say(text, slug, seen), 3500))
  }
  onBeforeUnmount(() => timers.forEach(clearTimeout))
  return { remark }
}
