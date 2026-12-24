export default defineAppConfig({
  ui: {
    colors: { primary: 'blue', secondary: 'orange', neutral: 'zinc' },
    prose: { h2: { slots: { base: 'text-2xl font-semibold tracking-tight mt-14 mb-5' } }, img: { slots: { base: 'rounded-xl ring ring-default bg-white w-full' } } },
  },
})
