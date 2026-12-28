// A system told by messages: who speaks to whom, and what changes at each step. Payments and orders are both told this way.
export type Tone = 'ok' | 'bad' | 'wait'
/** One message: from an actor, to an actor, what it says, why, and the facts that change. */
export type Step = [
  from: number,
  to: number,
  say: string,
  why: string,
  tone?: Tone,
  facts?: Record<number, [string, Tone?]>,
]
export interface Story {
  actors: { icon: string; name: string }[]
  facts: { name: string; start: string }[]
  cases: { name: string; icon: string; steps: Step[] }[]
}

/** The state of each fact once a step is done: the last change wins, and a fact nobody touched keeps its start. */
export function factsAfter(story: Story, steps: Step[], step: number) {
  const played = steps.slice(0, step + 1)
  return story.facts.map((fact, i) => {
    const change = played.findLast(([, , , , , changes]) => changes?.[i])?.[5]?.[i]
    return { name: fact.name, value: change?.[0] ?? fact.start, tone: change?.[1] }
  })
}
const ICONS = { ok: 'i-lucide-check', bad: 'i-lucide-x', wait: 'i-lucide-arrow-right' }
export const toneIcon = (tone: Tone = 'wait') => ICONS[tone]
