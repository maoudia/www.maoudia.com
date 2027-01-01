// The preview of the studio: the large drawing at once, then the small ones to choose from.
import { needsEngine, wordsFor, type Subject } from './choices'
import { arts } from './flat/art'
import { flatFont } from './flat/letters'
import { startLayers, type Frame } from './layers'
import { scenes, type Size } from './model'
import { themeGround } from './pictures'
import { paintJob, type Press } from './press'
import type { Sheet } from './sheet'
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
interface Signals {
  /** Where each layer is now. */
  drawn: (frames: Frame[]) => void
  fail: () => void
}
const THUMB = { w: 480, h: 240 }

/** The drawings to choose from. They wait while a person moves something on the large one. */
function createSmall(press: Press, view: () => View) {
  /** What they show. */
  let shown = ''
  /** The small ones keep the places of the studio, and wear the theme. */
  const plain = (who: Sheet['who']): Sheet => ({
    who,
    dress: press.choices.dress[who],
    layers: startLayers('banner'),
  })
  async function paintArts() {
    const sheet = plain('maidaf')
    for (const [i, art] of arts.entries()) {
      const target = view().thumbs?.[i]
      if (!target) continue
      try {
        await flatFont()
        await paintFlat(target, flatBanner({ ...press.choices.flat, art, call: '' }, THUMB, sheet.dress), { sheet })
      } catch {
        // The name under the drawing is enough to choose.
      }
    }
  }
  async function paintScenes() {
    const sheet = plain('moncef')
    const ground = await themeGround(sheet.dress, THUMB)
    for (const [i, scene] of scenes.entries()) {
      const { text, thumbs } = view()
      const target = thumbs?.[i]
      if (!press.studio || !target) return
      const { banner, light } = press.choices
      const piece = { ...banner, scene, ...wordsFor(press.choices, text, scene), call: '', look: light }
      press.studio.banner(target, piece, THUMB, { sheet, dress: sheet.dress, ground })
      await new Promise((next) => setTimeout(next, 30))
    }
  }
  return () => {
    const { who, what } = view()
    const { banner, flat, light, dress } = press.choices
    const now = JSON.stringify([
      what === 'icon' || what === 'sign',
      dress[who],
      who === 'maidaf' ? flat : [banner, light, Boolean(press.studio)],
    ])
    if (now === shown) return
    shown = now
    void (who === 'maidaf' ? paintArts() : paintScenes())
  }
}

/** `view` is read at each drawing. */
export function createPreview(press: Press, view: () => View, { drawn, fail }: Signals) {
  let frame = 0
  let busy = false
  let again = false
  let later: ReturnType<typeof setTimeout> | undefined
  const paintSmall = createSmall(press, view)

  async function paintLarge() {
    const { who, what, size, stage } = view()
    if (!stage || (!press.studio && needsEngine({ who, what }))) return
    const { w, h } = size
    // The preview has the pixels of the screen; the file has the official size.
    const screen = Math.max(0.2, (stage.clientWidth * Math.min(2, devicePixelRatio)) / w)
    const scale = Math.min(2600 / Math.max(w, h), screen)
    // Drawn aside, then shown at once: the picture never blinks.
    const aside = document.createElement('canvas')
    const frames = await paintJob(press, aside, { who, what, size }, { scale, keep: true })
    const now = view()
    if (now.who !== who || now.what !== what || now.size !== size) return
    stage.width = aside.width
    stage.height = aside.height
    stage.getContext('2d')!.drawImage(aside, 0, 0)
    drawn(frames)
  }
  /** One drawing at a time. What changed meanwhile is drawn right after. */
  async function paintStage() {
    if (busy) {
      again = true
      return
    }
    busy = true
    await paintLarge().catch(fail)
    busy = false
    if (!again) return
    again = false
    frame = requestAnimationFrame(paintStage)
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
      later = setTimeout(paintSmall, 350)
    },
  }
}
