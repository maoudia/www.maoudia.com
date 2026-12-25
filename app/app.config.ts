const soft = 'rounded-[calc(var(--round)*1.75rem)]'
const button = 'rounded-[calc(var(--round)*1.6rem)]'

export default defineAppConfig({
  ui: {
    colors: { primary: 'blue', secondary: 'orange', neutral: 'slate' },
    button: { slots: { base: button }, compoundVariants: [{ color: 'neutral', variant: 'outline', class: 'pane pane-press ring-0' }] },
    card: { slots: { root: `pane ${soft}` } },
    pageCard: { slots: { root: `pane ${soft}`, spotlight: 'bg-transparent' } },
    blogPost: { slots: { root: `pane pane-press ${soft}`, header: 'rounded-none' } },
    modal: { slots: { content: `pane pane-thick ${soft} ring-0 divide-default` } },
    popover: { slots: { content: `pane pane-thick ${soft} ring-0` } },
    dropdownMenu: { slots: { content: `pane pane-thick ${soft} ring-0` } },
    header: { slots: { root: 'dock bg-transparent border-0 backdrop-blur-none', container: 'pane pane-thick dock-bar' } },
    prose: {
      h2: { slots: { base: 'display text-3xl mt-16 mb-5' } },
      h3: { slots: { base: 'display text-xl' } },
      img: { slots: { base: 'rounded-xl ring ring-default bg-white w-full' } },
      pre: { slots: { base: 'pane ring-0 border-0 bg-transparent' } },
    },
  },
})
