import type { Face, Mood } from '~/scenes/face'

/** The body in 3D. It comes after the page, and only on a machine that draws it well: until then, a picture. */
export function useGuideBody(
  canvas: Readonly<Ref<HTMLCanvasElement | null>>,
  { open, asleep, tip }: GuideFlags,
  mood: Ref<Mood>,
) {
  const { look, night, still } = useLook()
  const body = shallowRef<Face>()
  /** True when the body in 3D is on the page, not its picture. */
  const solid = ref(false)
  let gone = false
  let coming = false
  let rest: ReturnType<typeof setTimeout> | undefined

  const run = () => body.value?.run(solid.value && !document.hidden && !asleep.value)
  function appear() {
    solid.value = true
    run()
  }
  /** A phone waits until it is asked. */
  async function wake() {
    clearTimeout(rest)
    if (body.value) {
      appear()
      return
    }
    if (coming || still() || !canvas.value) return
    coming = true
    const made = await createFace(canvas.value).catch(() => undefined)
    coming = false
    if (gone) made?.destroy()
    if (gone || !made) return
    body.value = made
    made.dress(night.value)
    appear()
    relax()
    made.act(tip.value ? 'wave' : mood.value)
  }
  /** On a phone, the picture comes back once the talk is over: a body in 3D that nobody watches slows the scroll and empties the battery. */
  function relax() {
    clearTimeout(rest)
    if (!matchMedia('(pointer: coarse)').matches) return
    rest = setTimeout(() => {
      if (open.value) return
      solid.value = false
      run()
    }, 3000)
  }
  function wakeLater() {
    setTimeout(() => {
      if (!asleep.value) wake()
    }, 1500)
  }

  watch(open, relax)
  watch(mood, (value) => body.value?.act(value))
  watch(tip, (value) => {
    if (!value) return
    body.value?.act('wave')
    body.value?.say(value)
  })
  watch(look, () => body.value?.dress(night.value))
  onMounted(() => {
    if (matchMedia('(min-width: 1024px) and (pointer: fine)').matches)
      ('requestIdleCallback' in window ? requestIdleCallback : setTimeout)(wakeLater)
    document.addEventListener('visibilitychange', run)
  })
  onBeforeUnmount(() => {
    gone = true
    clearTimeout(rest)
    body.value?.destroy()
    document.removeEventListener('visibilitychange', run)
  })
  return { body, solid, wake }
}

/** Its eyes follow the pointer. */
export function useGuideEyes(face: Readonly<Ref<HTMLElement | null>>, body: Readonly<Ref<Face | undefined>>) {
  const { still } = useLook()
  let frame = 0
  function follow(event: PointerEvent) {
    if (frame || still() || !face.value) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const box = face.value?.getBoundingClientRect()
      if (!box) return
      const x = event.clientX - box.x - box.width / 2
      const y = event.clientY - box.y - box.height / 2
      const far = Math.hypot(x, y) || 1
      const reach = Math.min(1, far / 160)
      body.value?.watch((x / far) * reach, (-y / far) * reach)
    })
  }
  onMounted(() => addEventListener('pointermove', follow, { passive: true }))
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    removeEventListener('pointermove', follow)
  })
}
