// The app that the agents build, cube by cube: which cube, where and when.
import { smooth, type Spot } from './layout'

/** H and O are orange, b is blue, w is white. */
const SCREENS: Record<string, string> = {
  split: 'HHHHHHH|.......|wwwwwww|.......|bb.bb.b|.......|.OOOOO.',
  breathe: 'HHHHHHH|..bbb..|.bwwwb.|.bwOwb.|.bwwwb.|..bbb..|.......',
  pick: 'HHHHHHH|www....|.......|OOOOOOO|.......|wwww...|wwwww..',
}
export const CUBES = 49
/** The cube in the middle carries the fault. */
const FAULTY = 24

/** How far the app is: `built` goes from 0 to 1. */
export interface Assembly {
  screen: string
  built: number
  fault: boolean
}
export const screenOf = (id: string) => SCREENS[id]!.replaceAll('|', '')

/** The cubes fly around the app, then take their seat one after the other. */
export function cubeAt(i: number, { screen, built, fault }: Assembly, time: number) {
  const broken = fault && i === FAULTY
  const kind = screen[i]!
  const orbit = i * 2.4 + time * 1.6
  const seated = smooth((built - (i / CUBES) * 0.6) / 0.4)
  const start: Spot = [Math.cos(orbit) * 2.5, Math.sin(i * 1.3) * 1.1 + 0.4, Math.sin(orbit) * 2.5]
  const seat: Spot = [
    ((i % 7) - 3) * 0.32,
    (3 - Math.floor(i / 7)) * 0.34,
    broken ? 0.55 + Math.sin(time * 9) * 0.1 : 0.05,
  ]
  return {
    kind,
    broken,
    start,
    seat,
    seated,
    turn: [(1 - seated) * orbit, (1 - seated) * orbit, broken ? time * 3 : 0] as Spot,
    shown: built > 0 && (kind !== '.' || broken),
  }
}
