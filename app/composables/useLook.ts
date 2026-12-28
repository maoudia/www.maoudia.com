let frame = 0
/** The look the visitor chose. The server always renders the default one. */
export function useLook() {
  const look = useState<Look>('look', () => ({ ...defaultLook }))
  const apply = (part: Partial<Look>) => {
    // Choosing an hour stops the clock.
    look.value = { ...look.value, ...(part.hour !== undefined && { real: false }), ...part }
    applyLook(look.value, document.documentElement)
    saveText(LOOK_KEY, JSON.stringify(look.value))
  }
  /** A choice of the hand: it stops a look that is still on its way. */
  const set = (part: Partial<Look>) => {
    cancelAnimationFrame(frame)
    apply(part)
  }
  /** The dials travel to the new look instead of jumping. */
  function travel(part: Partial<Look>) {
    cancelAnimationFrame(frame)
    const from = { ...look.value }
    const to = { ...from, ...(part.hour !== undefined && { real: false }), ...part }
    const start = performance.now()
    const turn = ((to.hour - from.hour + 36) % 24) - 12
    const spin = ((to.hue - from.hue + 540) % 360) - 180
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return set(to)
    // The material is taken at once: a hand that stops the journey keeps it.
    apply({ material: to.material })
    const step = (now: number) => {
      const share = Math.min(1, (now - start) / 900)
      const eased = 1 - (1 - share) ** 3
      apply(
        share === 1
          ? to
          : {
              material: to.material,
              real: to.real,
              energy: to.energy,
              text: to.text,
              contrast: to.contrast,
              hour: (from.hour + turn * eased + 24) % 24,
              hue: (from.hue + spin * eased + 360) % 360,
              depth: from.depth + (to.depth - from.depth) * eased,
            },
      )
      if (share < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }
  /** Another light in the same material. Only Symbiose may change the material too, when somebody asks for it. */
  function surprise(material = look.value.material) {
    travel({ material, hour: Math.random() * 24, hue: Math.random() * 360, depth: 0.2 + Math.random() * 0.8 })
  }
  /** The sky follows the clock of the visitor, or stays where it is. */
  const follow = (real: boolean) => (real ? travel({ hour: hourNow(), real }) : set({ real }))
  const night = computed(() => isNight(look.value.hour))
  /** True when nothing should move: the visitor's system or the energy dial says so. */
  const still = () => look.value.energy === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches
  return { look, set, travel, surprise, follow, night, still }
}
