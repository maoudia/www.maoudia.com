// One set of 3D books, three ways to arrange them. The covers are the real ones: they are on the left page too once the book is open, and give the spine its color. A book without an image gets a plain cover with its title.
import type { PerspectiveCamera, WebGLRenderer } from 'three'
import { disposeScene } from './dispose'
import { loadCover } from './library/books'
import type { Arrangement } from './library/layouts'
import { bookAt, listenToPointer } from './library/pointer'
import { createRoom } from './library/room'
import { newReading } from './library/state'

export type { Arrangement } from './library/layouts'

function fit(renderer: WebGLRenderer, camera: PerspectiveCamera, box: HTMLElement) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setSize(box.clientWidth, box.clientHeight, false)
  camera.aspect = box.clientWidth / box.clientHeight
  camera.updateProjectionMatrix()
}
/** Tells when the box has a new size, and when it comes on the screen or leaves it. */
function watchBox(box: HTMLElement, onSize: () => void, onSeen: (seen: boolean) => void) {
  const sized = new ResizeObserver(onSize)
  const seen = new IntersectionObserver(([entry]) => onSeen(entry!.isIntersecting))
  sized.observe(box)
  seen.observe(box)
  return () => {
    sized.disconnect()
    seen.disconnect()
  }
}

// eslint-disable-next-line max-params -- BookLibrary.vue calls it this way: the signature is public.
export async function createLibrary(
  canvas: HTMLCanvasElement,
  books: Book[],
  lang: 'en' | 'fr',
  quiet: () => boolean,
  onPick: (index: number) => void,
) {
  const covers = await Promise.all(books.map(loadCover))
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const box = canvas.parentElement!
  const reading = newReading()
  const room = createRoom(books, covers, lang, reading)
  const { scene, camera } = room
  let request = 0
  let visible = false
  let before = 0

  function tick(now: number) {
    const still = quiet()
    room.move(Math.min(0.05, (now - before) / 1000 || 0.016), still)
    before = now
    renderer!.render(scene, camera)
    request = visible && !document.hidden && !still ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (!request) request = requestAnimationFrame(tick)
  }
  function dress() {
    room.dress(renderer!)
    wake()
  }
  function layout() {
    if (!box.clientWidth) return // Hidden by the accordion.
    fit(renderer!, camera, box)
    room.arrange()
    wake()
  }

  const stopListening = listenToPointer(canvas, reading, { hit: (at) => bookAt(at, camera, room.items), wake, onPick })
  const stopWatching = watchBox(box, layout, (seen) => {
    visible = seen
    if (seen) wake()
  })
  document.addEventListener('visibilitychange', wake)
  dress()

  return {
    dress,
    zoom(value: number) {
      reading.near = value
      wake()
    },
    arrange(next: Arrangement) {
      Object.assign(reading, { mode: next, spin: 0, over: -1 })
      room.unwind()
      room.arrange()
      wake()
    },
    pick(index: number) {
      reading.picked = index
      reading.over = -1
      if (index >= 0) {
        room.write(index)
        if (reading.mode === 'shelf') reading.spin = 0
      }
      wake()
    },
    /** Everything outside this subject goes dark. */
    show(shelf?: Shelf) {
      room.show(shelf)
      wake()
    },
    destroy() {
      cancelAnimationFrame(request)
      stopWatching()
      document.removeEventListener('visibilitychange', wake)
      stopListening()
      disposeScene(scene)
      room.destroy()
      renderer.dispose()
    },
  }
}
