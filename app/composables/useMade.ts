import type { Block } from '~/assistant/composer'

/** Who chose the blocks: the rules, a model by its name, the agent of the visitor, or whoever made the link. */
interface Made {
  need: string
  blocks: Block[]
  by: 'rules' | 'model' | 'agent' | 'link'
  model: string
  /** The model was there and did not make a page. */
  failed: boolean
  /** The rules recognised nothing in the need. */
  unsure: boolean
}
export const useMade = () =>
  useState<Made>('made', () => ({ need: '', blocks: [], by: 'rules', model: '', failed: false, unsure: false }))

/** Opens the page for a need. The panel of Symbiose is too narrow for it. */
export function useComposePage() {
  const { to } = useSite()
  const route = useRoute()
  const made = useMade()
  return async (need: string) => {
    made.value = { ...made.value, need, blocks: [] }
    const path = to('made-to-measure/')
    if (route.path !== path) await navigateTo(path)
  }
}
