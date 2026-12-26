/** The look the visitor chose. The server always renders the default one. */
export function useLook() {
  const look = useState<Look>('look', () => ({ ...defaultLook }))
  const set = (part: Partial<Look>) => {
    look.value = { ...look.value, ...part }
    applyLook(look.value, document.documentElement)
    try { localStorage.setItem(LOOK_KEY, JSON.stringify(look.value)) } catch { /* Storage can be off. */ }
  }
  const night = computed(() => isNight(look.value.hour))
  /** True when nothing should move: the visitor's system or the energy dial says so. */
  const still = () => look.value.energy === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches
  return { look, set, night, still }
}
