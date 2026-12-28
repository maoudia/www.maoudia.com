import type { Face } from '~/scenes/face'

/** The nearest bed that is on the screen: the one of the bar, or the one of the footer. */
function nearestBed(x: number, y: number) {
  const beds = [...document.querySelectorAll('[data-bed]')]
    .map((one) => one.getBoundingClientRect())
    .filter((one) => one.height && one.top >= 0 && one.bottom <= innerHeight)
    .map((one) => ({ x: one.x + Math.max(one.width, 34) / 2, y: one.y + one.height / 2 }))
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
  return beds[0]
}

/** The assistant flies to its bed, and comes back from it. */
export function useGuideSleep(
  face: Readonly<Ref<HTMLElement | null>>,
  { at, room, nest, measure }: GuidePlace,
  { body, wake }: { body: Readonly<Ref<Face | undefined>>; wake: () => void },
  quiet: () => void,
) {
  const { shy, asleep, nap } = useGuideState()
  const { still } = useLook()

  /** The way to the bed, from the corner. */
  function flyToBed() {
    measure()
    const box = face.value!
    const homeX = innerWidth - 16 - box.offsetWidth / 2
    const homeY = room.value.top + box.offsetHeight / 2
    const bed = nearestBed(homeX - at.value.x * room.value.w, homeY - at.value.y * room.value.h)
    nest.value = bed && { x: Math.round(bed.x - homeX), y: Math.round(bed.y - homeY) }
  }
  /** It closes its eyes and flies to its bed. */
  function sleep() {
    if (asleep.value || nest.value) return
    quiet()
    flyToBed()
    body.value?.nap()
    setTimeout(
      () => {
        asleep.value = true
        shy.value = false
        body.value?.run(false)
      },
      still() ? 0 : 1050,
    )
  }
  function getUp() {
    nest.value = undefined
    measure()
    if (matchMedia('(pointer: fine)').matches) wake()
    body.value?.act('wave')
  }
  // Before the page changes: the bed that was clicked is still there.
  watch(
    asleep,
    (value) => {
      if (value) return
      flyToBed()
      body.value?.run(true)
      requestAnimationFrame(() => requestAnimationFrame(getUp))
    },
    { flush: 'sync' },
  )
  watch(nap, (value) => {
    if (!value) return
    nap.value = false
    sleep()
  })
  return { sleep }
}
