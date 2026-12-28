// Three ways to work, from no AI to a software factory. The hero, the guide, the third game and the MCP server share this file. Its words are in shared/content/method-text.ts.

export const LEVELS = ['hand', 'boosted', 'fusion'] as const
export type Level = (typeof LEVELS)[number]
export interface Need {
  clear: boolean
  checkable: boolean
  often: boolean
  costly: boolean
}
export type Reason = 'noCheck' | 'risky' | 'costly' | 'unclear' | 'once' | 'ready'

/** Which way of working fits a need, and the first reason that decides it. */
export function assessNeed({ clear, checkable, often, costly }: Need): { level: Level; reason: Reason } {
  if (!checkable) return { level: 'hand', reason: 'noCheck' }
  if (costly && !clear) return { level: 'hand', reason: 'risky' }
  if (costly) return { level: 'boosted', reason: 'costly' }
  if (!clear) return { level: 'boosted', reason: 'unclear' }
  if (!often) return { level: 'boosted', reason: 'once' }
  return { level: 'fusion', reason: 'ready' }
}

type Who = 'person' | 'both' | 'agent'
/** Who does each step of the lifecycle, by level: hand, boosted, fusion. */
const WHO: [Who, Who, Who][] = [
  ['person', 'person', 'person'],
  ['person', 'both', 'both'],
  ['person', 'person', 'both'],
  ['person', 'both', 'agent'],
  ['person', 'both', 'agent'],
  ['person', 'both', 'agent'],
  ['person', 'person', 'agent'],
  ['person', 'both', 'both'],
]
export const whoDoes = (level: Level) => WHO.map((step) => step[LEVELS.indexOf(level)]!)
