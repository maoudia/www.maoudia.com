/**
 * The layers of docs/architecture.md, checked on each pull request: `npm run arch`.
 * kernel <- domain <- content <- application <- the pages, the server and the Worker.
 * Nuxt imports some names by itself, out of sight of this tool: `tsc -p shared` refuses those in the shared layers.
 */
const layer = (name, from, allowed, comment) => ({
  name,
  comment,
  severity: 'error',
  from: { path: from },
  to: { pathNot: allowed },
})

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: 'no-cycles', severity: 'error', from: {}, to: { circular: true } },
    layer('kernel-is-alone', '^shared/kernel', '^shared/kernel', 'The words every layer shares depend on nothing.'),
    layer(
      'domain-is-pure',
      '^shared/domain',
      '^shared/(domain|kernel)',
      'Rules without a framework, a page or a text.',
    ),
    layer(
      'content-is-data',
      '^shared/content',
      '^shared/(content|domain|kernel)',
      'Texts and lists, in both languages.',
    ),
    layer(
      'application-is-portable',
      '^shared/application',
      '^shared/',
      'The same use cases in a page, a build and the Worker.',
    ),
    layer('worker-is-thin', '^worker', '^(worker|shared)/', 'The Worker is an adapter over HTTP.'),
    layer(
      'server-is-thin',
      '^server',
      ['^(server|shared)/', '^node:', '^(crypto|fs|path)$', 'node_modules', '^@nuxt/content/server$'],
      'Files written at build time.',
    ),
    layer(
      'simulations-are-pure',
      '^app/simulations',
      '^(app/simulations|shared)/',
      'The rules of the games work without a screen.',
    ),
    {
      name: 'engines-do-not-know-the-pages',
      comment: 'A scene or a drawing receives what it needs. It never reaches for a component.',
      severity: 'error',
      from: { path: '^app/(scenes|brand|assistant|simulations|utils)' },
      to: { path: '^app/(components|pages|layouts)' },
    },
    {
      name: 'three-stays-in-the-scenes',
      comment: 'three.js is heavy: one door, so that no page loads it by accident.',
      severity: 'error',
      from: { path: '^app', pathNot: '^app/(scenes|brand)' },
      to: { path: 'node_modules/three', dependencyTypesNot: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: '.nuxt/tsconfig.app.json' },
    enhancedResolveOptions: { extensions: ['.ts', '.vue', '.mjs', '.js'] },
  },
}
