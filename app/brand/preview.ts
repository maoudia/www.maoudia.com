// The preview of the studio: the large drawing at once, then the small ones to choose from.
import { wordsFor, type Subject } from './choices'
import { arts } from './flat/art'
import { flatFont } from './flat/letters'
import { scenes, type Size } from './model'
import { paintJob, type Press } from './press'
import { paintFlat } from './svg'
import { flatBanner } from './vector'

type Canvases = readonly HTMLCanvasElement[] | null | undefined
interface View extends Subject {
  text: (typeof studioText)[Lang]
  size: Size
  stage: HTMLCanvasElement | null | undefined
  /** One canvas for each scene, or for each drawing of MAIDAF. */
  thumbs: Canvases
}
const THUMB = { w: 480, h: 240 }

/** `view` is read at each drawing. `fail` is called when a drawing did not work. */
export function createPreview(press: Press, view: () => View, fail: () => void) {
  let frame = 0
  let turn = 0
  let later: ReturnType<typeof setTimeout> | undefined

  async function paintStage() {
    const { who, what, size, stage } = view()
    const mark = ++turn
    if (!stage || (!press.studio && who !== 'maidaf')) return
    const { w, h } = size
    // The preview has the pixels of the screen; the file has the official size.
    const screen = Math.max(0.2, (stage.clientWidth * Math.min(2, devicePixelRatio)) / w)
    const scale = Math.min(2600 / Math.max(w, h), screen)
    if (who !== 'maidaf') {
      await paintJob(press, stage, { who, what, size }, { scale })
      return
    }
    // MAIDAF is drawn aside: a slow picture never covers a newer one.
    const aside = document.createElement('canvas')
    await paintJob(press, aside, { who, what, size }, { scale }).catch(fail)
    if (mark !== turn) return
    stage.width = aside.width
    stage.height = aside.height
    stage.getContext('2d')!.drawImage(aside, 0, 0)
  }

  async function paintArts() {
    for (const [i, art] of arts.entries()) {
      const target = view().thumbs?.[i]
      if (!target) continue
      try {
        await flatFont()
        await paintFlat(target, flatBanner({ ...press.choices.flat, art, call: '' }, THUMB))
      } catch {
        // The name under the drawing is enough to choose.
      }
    }
  }
  async function paintScenes() {
    for (const [i, scene] of scenes.entries()) {
      const { text, thumbs } = view()
      const target = thumbs?.[i]
      if (!press.studio || !target) return
      const { banner, light } = press.choices
      const piece = { ...banner, scene, ...wordsFor(press.choices, text, scene), call: '', look: light }
      press.studio.banner(target, piece, THUMB)
      await new Promise((next) => setTimeout(next, 30))
    }
  }

  function stop() {
    cancelAnimationFrame(frame)
    clearTimeout(later)
  }
  return {
    stop,
    refresh() {
      stop()
      frame = requestAnimationFrame(paintStage)
      later = setTimeout(() => (view().who === 'maidaf' ? paintArts() : paintScenes()), 350)
    },
  }
}
