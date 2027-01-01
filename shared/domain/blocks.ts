// The blocks of a page made to measure, by name: « lab order », « role massa », « timeline ». A link carries these names and nothing else.
import { LOBES } from './mind.ts'

export const LABS = ['address', 'payment', 'order', 'price', 'chain'] as const

/** Every block that a link or an agent can ask for. */
export const blockNames = (roles: string[]) => [
  ...LABS.map((id) => `lab ${id}`),
  ...roles.map((id) => `role ${id}`),
  ...LOBES.map((lobe) => `strengths ${lobe}`),
  'tools',
  'timeline',
  'contact',
]
