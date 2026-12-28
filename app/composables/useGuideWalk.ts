import type { Face } from '~/scenes/face'

/** Something to read or to touch. */
const USEFUL =
  'p, h1, h2, h3, h4, li, a, button, input, textarea, img, svg, canvas, video, figure, pre, table, label, header, nav, .pane, [role]:not(main):not([role="presentation"])'
const THIRDS = [0, 1, 2]
const POINTS = THIRDS.flatMap((row) => THIRDS.map((column) => ({ x: column / 2, y: row / 2 })))

/** The assistant takes a walk now and then, where nothing is written. `isCalm` says when it may. */
export function useGuideWalk(
  root: Readonly<Ref<HTMLElement | null>>,
  { at, boxAt }: GuidePlace,
  body: Readonly<Ref<Face | undefined>>,
  isCalm: () => boolean,
) {
  const walking = ref(false)
  let strolls: ReturnType<typeof setTimeout>[] = []
  let settle: ReturnType<typeof setTimeout> | undefined
  const later = (what: () => void, wait: number) => {
    strolls.push(setTimeout(what, wait))
  }

  /** True when the assistant would cover something useful. */
  function covers(x: number, y: number) {
    const { left, top, width, height } = boxAt({ x, y })
    return POINTS.some((point) =>
      document
        .elementsFromPoint(left + width * point.x, top + height * point.y)
        .find((one) => !root.value?.contains(one))
        ?.closest(USEFUL),
    )
  }
  const farFrom = (x: number, y: number) => Math.hypot(x - at.value.x, y - at.value.y)
  function go(x: number, y: number) {
    if (farFrom(x, y) < 0.02) return
    walking.value = true
    body.value?.watch(Math.sign(at.value.x - x), Math.sign(y - at.value.y) * 0.4)
    at.value = { x, y }
    later(() => {
      walking.value = false
    }, 2600)
  }
  function stroll() {
    strolls = []
    later(stroll, 22000 + Math.random() * 18000)
    if (!isCalm()) return
    for (let i = 0; i < 14; i++) {
      const x = Math.random() < 0.7 ? Math.round(Math.random()) : Math.random()
      const y = Math.random() * 0.9
      if (farFrom(x, y) > 0.2 && !covers(x, y)) {
        go(x, y)
        return
      }
    }
    body.value?.wink()
  }
  /** The page moves under it: when text comes there, it goes back to its corner. */
  function scrolled() {
    clearTimeout(settle)
    settle = setTimeout(() => {
      const { x, y } = at.value
      if (isCalm() && (x || y) && covers(x, y)) go(0, 0)
    }, 250)
  }
  onMounted(() => {
    // Only with a mouse: on a phone every place is useful.
    if (matchMedia('(min-width: 1024px) and (pointer: fine)').matches) later(stroll, 16000)
    addEventListener('scroll', scrolled, { passive: true })
  })
  onBeforeUnmount(() => {
    strolls.forEach(clearTimeout)
    clearTimeout(settle)
    removeEventListener('scroll', scrolled)
  })
  return { walking }
}
