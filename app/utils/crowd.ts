// The people of the drawings. They are never the same twice: another team at each visit, and each time the drawing changes.
const SKINS = ['#f8dcc4', '#f1c7a3', '#e3ab7c', '#c98d5e', '#a56c43', '#8d5a3b', '#5f3a25']
const HAIRS = ['#15100e', '#2b1b13', '#4a2f1f', '#6e6b70', '#8a4b22', '#c98f4a']
/** Over the head, then behind it. */
const CUTS: { top?: string; back?: string }[] = [
  { top: 'M-5.9-4.6q-.6-7.4 5.9-7.4t5.9 7.4q-1.6-3.4-5-3.6t-6.8 3.6Z' },
  {
    top: 'M-5.8-5.2q0-6.6 5.8-6.6t5.8 6.6q-5.8-3-11.6 0Z',
    back: 'M0-13.4a8 7.6 0 0 1 8 7.6q0 5-3 6.8h-10q-3-1.8-3-6.8a8 7.6 0 0 1 8-7.6Z',
  },
  { top: 'M-5.8-4q-.9-8 5.8-8t5.8 8l-1.4-3h-8.8Z' },
  {
    top: 'M-5.9-4.2q-.4-7.6 5.9-7.6t5.9 7.6q-4.4-.8-6.4-4-1.6 3.2-5.4 4Z',
    back: 'M0-12.4q7.4 0 7.4 8v7.2h-14.8v-7.2q0-8 7.4-8Z',
  },
  { top: 'M-5.6-5.8q.2-5.6 5.6-5.6t5.6 5.6q-5.6-2.2-11.2 0Z' },
  { top: 'M-5.8-4.8q-.2-6.8 5.8-6.8t5.8 6.8q-2.4-2.6-3.4-3.2-4 1.8-8.2 3.2Z' },
  { top: 'M-5.8-4.8q-.2-6.8 5.8-6.8t5.8 6.8q-5.8-4.4-11.6 0Z', back: 'M-3-13.2a3 3 0 1 1 6 0a3 3 0 1 1-6 0Z' },
  {},
]
/** One person, always the same for the same number. Neighbours never share a skin or a cut. */
export function personOf(seed: number) {
  const roll = (salt: number) => {
    const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453
    return x - Math.floor(x)
  }
  const cut = CUTS[(seed * 3) % CUTS.length]!
  const skin = (seed * 2) % SKINS.length
  return {
    skin: SKINS[skin]!,
    hair: HAIRS[Math.floor(roll(1) * (skin > 3 ? 4 : HAIRS.length))]!,
    ...cut,
    beard: !cut.back && roll(2) < 0.4,
    glasses: roll(3) < 0.28,
    shirt: Math.floor(roll(4) * 3),
  }
}
/** The number of the first person. The server always draws the same one, the browser picks another. */
export function useCrowd(change?: () => unknown) {
  const first = ref(0)
  const next = () => {
    first.value = 1 + Math.floor(Math.random() * 9999)
  }
  onMounted(next)
  if (change) watch(change, next)
  return first
}
const MOODS = ['calm', 'calm', 'wink', 'calm', 'talk', 'calm', 'think', 'calm', 'laugh']
/** The picture of Symbiose for an agent. Most of them are calm. */
export const agentFace = (mood = 0) => `/images/brand/assistant/small/${MOODS[mood % MOODS.length]}.webp`
