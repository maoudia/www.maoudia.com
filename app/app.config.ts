const soft = 'rounded-(--r)'

export default defineAppConfig({
  ui: {
    colors: { primary: 'blue', secondary: 'orange', neutral: 'slate' },
    button: {
      slots: { base: 'rounded-full' },
      compoundVariants: [{ color: 'neutral', variant: 'outline', class: 'pane pane-press ring-0' }],
    },
    input: { slots: { base: 'rounded-full' } },
    badge: { slots: { base: 'rounded-full' } },
    tabs: { slots: { list: 'rounded-full', indicator: 'rounded-full', trigger: 'rounded-full' } },
    alert: { slots: { root: 'rounded-(--r-in)' } },
    card: { slots: { root: `pane ${soft}` } },
    pageCard: { slots: { root: `pane ${soft}`, spotlight: 'bg-transparent' } },
    blogPost: { slots: { root: `pane pane-press ${soft}`, header: 'rounded-none' } },
    modal: { slots: { content: `pane pane-thick ${soft} ring-0 divide-default` } },
    popover: { slots: { content: `pane pane-thick ${soft} ring-0` } },
    dropdownMenu: { slots: { content: `pane pane-thick ${soft} ring-0` } },
    header: {
      slots: { root: 'dock bg-transparent border-0 backdrop-blur-none', container: 'pane pane-thick dock-bar' },
    },
    // On a phone, a capsule that floats like the header, not a band across the page.
    contentToc: {
      slots: {
        root: 'max-lg:bg-transparent max-lg:backdrop-blur-none max-lg:top-[4.6rem]',
        container: 'toc max-lg:border-0 max-lg:rounded-3xl max-lg:px-5 max-lg:py-3',
      },
    },
    prose: {
      h2: { slots: { base: 'display text-3xl mt-16 mb-5' } },
      h3: { slots: { base: 'display text-xl' } },
      img: { slots: { base: 'rounded-(--r-in) ring ring-default bg-white w-full' } },
      pre: {
        slots: {
          base: 'pane ring-0 border-0 bg-transparent whitespace-pre wrap-normal overscroll-x-contain text-xs/5 sm:text-sm/6 [tab-size:2] print:whitespace-pre-wrap [&>code]:block [&>code]:w-max [&>code]:min-w-full print:[&>code]:w-auto',
        },
      },
    },
  },
})
