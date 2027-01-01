// What another part of the brand page asks the studio to open. The studio may not be awake yet: the order waits for it.
import type { Owner } from '~/brand/bundle'
import type { Dress } from '~/brand/dress'

interface StudioOrder {
  who: Owner
  /** A sign to edit, on its background, in its size. */
  sign?: { file: string; dress: Dress; w: number; h: number }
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
