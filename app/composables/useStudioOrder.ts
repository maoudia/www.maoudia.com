// What another part of the brand page asks the studio to open. The studio may not be awake yet: the order waits for it.
import type { Owner } from '~/brand/bundle'
import type { Choices } from '~/brand/choices'
import type { Dress } from '~/brand/dress'

interface StudioOrder {
  who: Owner
  /** A sign to edit, on its background, in its size. */
  sign?: { file: string; dress: Dress; w: number; h: number }
  /** The icon of the brand, and the background that fills it. */
  icon?: { dress: Dress; w: number }
}
export function useStudioOrder() {
  const order = useState<StudioOrder | undefined>('studio-order')
  return {
    order,
    send(next: StudioOrder) {
      order.value = next
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      const place = document.getElementById('editor') ?? document.getElementById('studio')
      place?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    },
  }
}

interface Desk {
  owner: Ref<Owner>
  kind: Ref<StudioKind>
  choices: Choices
  chosen: Record<StudioKind, string>
  custom: { w: number; h: number }
}
/** The studio does what was asked, now and later. */
export function useStudioOrders({ owner, kind, choices, chosen, custom }: Desk) {
  const { order } = useStudioOrder()
  function show(what: StudioKind, { dress, w, h }: { dress: Dress; w: number; h: number }) {
    kind.value = what
    choices.dress[owner.value] = dress
    chosen[what] = 'custom'
    Object.assign(custom, { w, h })
  }
  function obey() {
    const { value: next } = order
    if (!next) return
    order.value = undefined
    owner.value = next.who
    const { sign, icon } = next
    if (sign) {
      choices.sign[next.who] = sign.file
      show('sign', sign)
    }
    if (!icon) return
    Object.assign(choices.icon, { subject: 'portrait', ground: 'duo', shape: 'round' })
    choices.flatIcon = { tint: 'blue', shape: 'round' }
    show('icon', { ...icon, h: icon.w })
  }
  watch(order, obey)
  return obey
}
