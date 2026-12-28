/** Where the assistant is: on the page, shy behind the edge, or asleep in its bed. The bar, the footer and the settings read it too. */
export function useGuideState() {
  const shy = useState('guide-hidden', () => false)
  const asleep = useState('guide-asleep', () => false)
  /** Asks it to go to bed. It flies there before it sleeps. */
  const nap = useState('guide-nap', () => false)
  const there = computed(() => !shy.value && !asleep.value)
  /** It goes to bed, or comes back. */
  function call() {
    if (there.value) nap.value = true
    else shy.value = asleep.value = false
  }
  return { shy, asleep, nap, there, call }
}

/** What the parts of the assistant share: its body, its place, its walks and its remarks. */
export interface GuideFlags {
  shy: Ref<boolean>
  asleep: Ref<boolean>
  /** The panel is open. */
  open: Ref<boolean>
  /** Shy, it comes out a little when somebody is near. */
  peek: Ref<boolean>
  /** What it says by itself, in a small bubble. */
  tip: Ref<string>
}
