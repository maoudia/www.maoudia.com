// The desk of the "Uses" page. One unit is about 20 cm. Every object can be touched, and the desk goes up.
import { createFrames } from './desk/frames'
import { createFinder, listenToHand } from './desk/hand'
import { within } from './desk/rules'
import { createView } from './desk/view'

export function createDesk(canvas: HTMLCanvasElement, still: () => boolean, pick: (id: string) => void) {
  const renderer = createRenderer(canvas)
  if (!renderer) return
  const view = createView(renderer, still)
  const { state } = view
  const { refresh, run } = createFrames(view.draw, still)
  const turnTo = (aim: number) => {
    state.aim = within(aim)
    refresh()
  }
  const letGo = listenToHand(canvas, {
    find: createFinder(canvas, view.scene, view.camera),
    pick,
    hover(id) {
      state.over = id
      refresh()
    },
    aim: () => state.aim,
    turnTo,
  })
  return {
    choose(id: string) {
      state.chosen = id
      state.since = performance.now() / 1000
      refresh()
    },
    stand(value: boolean) {
      state.goal = value ? 1 : 0
      refresh()
    },
    turn: (step: number) => turnTo(state.aim + step),
    dress(night: boolean) {
      view.dress(night)
      refresh()
    },
    size(width: number, height: number) {
      view.size(width, height)
      refresh()
    },
    run,
    destroy() {
      run(false)
      letGo()
      view.destroy()
    },
  }
}
export type Desk = NonNullable<ReturnType<typeof createDesk>>
