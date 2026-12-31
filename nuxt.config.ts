import { globSync, readFileSync } from 'node:fs'
import codeTheme from './scripts/code-theme'
import { tagSlug } from './shared/kernel/site'

// The Markdown version of every page. The crawler only follows links to pages, so they are listed here.
const markdown = globSync('content/{en,fr}/**/*.md', { cwd: import.meta.dirname }).map((file) =>
  file.replace(/^content\/(en\/)?/, '/raw/'),
)
const tagsOf = (file: string) =>
  (readFileSync(`${import.meta.dirname}/${file}`, 'utf8').match(/^tags: \[(.*)\]$/m)?.[1] ?? '')
    .split(',')
    .map((tag) => tag.trim().replace(/^"|"$/g, ''))
    .filter(Boolean)
// One feed per tag, at the address it always had.
const tagFeeds = globSync('content/{en,fr}/blog/*.md', { cwd: import.meta.dirname }).flatMap((file) =>
  tagsOf(file).map((tag) => `${file.startsWith('content/fr') ? '/fr' : ''}/tags/${tagSlug(tag)}/index.xml`),
)

const sharedLayers = ['kernel', 'domain', 'content', 'application'].map(
  (layer) => `${import.meta.dirname}/shared/${layer}`,
)

interface TocLink {
  id: string
  text: string
  children?: TocLink[]
}
/** A page as Nuxt Content reads it: each node is a tag, its attributes, then what it holds. */
interface PageBody {
  value?: unknown[]
  toc?: { links: TocLink[] }
}

/** `## Title {#name}` gives a heading the same address in both languages. */
function nameHeading(node: unknown[], links: TocLink[] = []) {
  const last = node.at(-1)
  if (!/^h[2-4]$/.test(String(node[0])) || typeof last !== 'string') return
  const [mark, id] = /\s*\{#([\w-]+)\}$/.exec(last) ?? []
  if (!mark || !id) return
  const attributes = node[1] as { id: string }
  const rename = (own: TocLink[] = []) => {
    for (const link of own) {
      if (link.id === attributes.id) Object.assign(link, { id, text: link.text.replace(mark, '') })
      rename(link.children)
    }
  }
  rename(links)
  node[node.length - 1] = last.slice(0, -mark.length)
  attributes.id = id
}

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/content'],
  // The layers of docs/architecture.md. Nuxt imports their exports by itself, in pages and on the server.
  imports: { dirs: [...sharedLayers, 'scenes', 'simulations', 'brand', 'assistant'] },
  compatibilityDate: '2026-12-01',
  css: ['@fontsource-variable/mona-sans/wdth.css', '@fontsource-variable/hubot-sans/wdth.css', '~/assets/main.css'],
  // The look of the site (app/utils/look.ts) decides between light and dark.
  ui: { colorMode: false, experimental: { componentDetection: true } },
  fonts: { families: [{ name: 'Geist Mono', weights: ['400 600'], global: true }] },
  icon: {
    serverBundle: 'local',
    fetchTimeout: 20000,
    customCollections: [{ prefix: 'logo', dir: './public/images/logos' }],
    clientBundle: {
      scan: { globInclude: ['{app,shared,content}/**/*.{vue,ts,md}'], globExclude: [] },
      includeCustomCollections: false,
    },
  },
  content: {
    experimental: { sqliteConnector: 'native' },
    build: {
      markdown: {
        toc: { depth: 3 },
        highlight: {
          theme: { light: codeTheme, default: codeTheme, dark: codeTheme },
          langs: ['typescript', 'java', 'kotlin', 'xml', 'yaml', 'json', 'bash', 'mermaid'],
        },
      },
    },
  },
  experimental: { viewTransition: true, defaults: { nuxtLink: { trailingSlash: 'append' } } },
  app: {
    head: {
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/images/favicons/favicon-96x96.png' },
        { rel: 'apple-touch-icon', href: '/images/favicons/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'webmention', href: 'https://webmention.io/www.maoudia.com/webmention' },
        { rel: 'pingback', href: 'https://webmention.io/www.maoudia.com/xmlrpc' },
      ],
    },
  },
  nitro: {
    imports: { dirs: sharedLayers },
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: [
        '/',
        '/fr/',
        '/llms.txt',
        '/index.json',
        '/algolia.json',
        '/resume.json',
        '/.well-known/agent-skills/index.json',
        '/sitemap.xml',
        '/index.xml',
        '/fr/index.xml',
        '/blog/index.xml',
        '/fr/blog/index.xml',
        '/feed.json',
        '/fr/feed.json',
        ...new Set(tagFeeds),
        ...markdown,
      ],
    },
  },
  hooks: {
    // Every page also exists in French, under /fr.
    'pages:extend'(pages) {
      pages.push(
        ...pages.map((page) => ({
          ...page,
          name: `fr-${page.name}`,
          path: `/fr${page.path === '/' ? '' : page.path}`,
        })),
      )
    },
    'content:file:afterParse'({ file, content }) {
      const { value = [], toc } = (content.body ?? {}) as PageBody
      for (const node of value) if (Array.isArray(node)) nameHeading(node, toc?.links)
      content.minutes = Math.max(1, Math.round(String(file.body).split(/\s+/).length / 220))
    },
  },
})
