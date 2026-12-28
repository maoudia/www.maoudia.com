interface Spot {
  x: number
  y: number
}
interface Room {
  /** How far it can go, leftwards and upwards. */
  w: number
  h: number
  /** Its width, and the top of its corner. */
  face: number
  top: number
}
const AT_KEY = 'guide-at'
/** Its height for a width of one. */
const TALL = 1.12
const HOME = { x: 0, y: 0 }
const isSmall = () => innerWidth < 1024
const inside = (value: number) => Math.max(0, Math.min(1, value))

function roomOf(box: HTMLElement): Room {
  const top = innerHeight - box.offsetHeight - (isSmall() ? 80 : 16)
  return { w: innerWidth - box.offsetWidth - 32, h: top - 84, face: box.offsetWidth, top }
}
/** The bubble stays inside the window: pushed to the right when it would leave on the left, and under the head when there is no room above. */
function bubbleOf(spot: Spot, room: Room, width: number) {
  const left = innerWidth - 16 - spot.x * room.w - Math.min(width, innerWidth - 32)
  const above = room.top - spot.y * room.h
  const below = innerHeight - above - room.face * TALL
  const under = above < below
  return {
    side: under ? 'under' : 'over',
    style: {
      right: `${Math.min(0, left - 16)}px`,
      maxHeight: `${Math.round(under ? below - 32 : above - (isSmall() ? 16 : 88))}px`,
    },
  }
}

/** Where the assistant stands: 0 is its corner, 1 is the other side of the window, leftwards and upwards. */
export function useGuidePlace(face: Readonly<Ref<HTMLElement | null>>, { open, shy, peek }: GuideFlags) {
  const at = ref<Spot>({ ...HOME })
  const room = ref<Room>({ w: 0, h: 0, face: 0, top: 0 })
  /** True once a person chose the place: it stays there. */
  const placed = ref(false)
  /** On its way to bed, or out of it: where, from its corner. */
  const nest = ref<Spot>()
  /** The panel needs height. Where there is none, it opens from the corner. */
  const cramped = computed(() => {
    const above = room.value.top - at.value.y * room.value.h
    return Math.max(above - 72, room.value.top - above) < 480
  })
  const spot = computed(() => (open.value && cramped.value ? HOME : at.value))
  const bubble = computed(() => bubbleOf(spot.value, room.value, open.value ? 384 : 256))
  const move = computed(() => {
    if (nest.value) return { translate: `${nest.value.x}px ${nest.value.y}px`, scale: '0.28' }
    const { w, h, face: width } = room.value
    const x = shy.value ? 16 + width * (peek.value ? 0.1 : 0.74) : -spot.value.x * w
    return { translate: `${Math.round(x)}px ${Math.round(-spot.value.y * h)}px` }
  })

  function measure() {
    if (face.value) room.value = roomOf(face.value)
  }
  /** A person puts it there. */
  function put({ x, y }: Spot) {
    placed.value = true
    at.value = { x: inside(x), y: inside(y) }
    saveText(AT_KEY, JSON.stringify(at.value))
  }
  function restore() {
    const saved = savedJson(AT_KEY) as Spot | null | undefined
    if (!saved) return
    at.value = { x: inside(Number(saved.x) || 0), y: inside(Number(saved.y) || 0) }
    placed.value = true
  }
  /** Its box in the window, for a place. */
  const boxAt = ({ x, y }: Spot) => ({
    left: innerWidth - 16 - room.value.face - x * room.value.w,
    top: room.value.top - y * room.value.h,
    width: room.value.face,
    height: room.value.face * TALL,
  })
  onMounted(() => addEventListener('resize', measure))
  onBeforeUnmount(() => removeEventListener('resize', measure))
  return { at, room, placed, nest, bubble, move, measure, put, restore, boxAt }
}
export type GuidePlace = ReturnType<typeof useGuidePlace>
