import { globSync, readFileSync } from 'node:fs'

// The Markdown version of every page. The crawler only follows links to pages, so they are listed here.
const markdown = globSync('content/{en,fr}/**/*.md', { cwd: import.meta.dirname }).map((file) => file.replace(/^content\/(en\/)?/, '/raw/'))
// One feed per tag, at the address it always had.
const tagFeeds = globSync('content/{en,fr}/blog/*.md', { cwd: import.meta.dirname }).flatMap((file) => (readFileSync(`${import.meta.dirname}/${file}`, 'utf8').match(/^tags: \[(.*)\]$/m)?.[1] ?? '').split(',').map((tag) => tag.trim().replace(/^"|"$/g, '')).filter(Boolean)
  .map((tag) => `${file.startsWith('content/fr') ? '/fr' : ''}/tags/${tag.toLowerCase().replace(/[\s/]+/g, '-')}/index.xml`))

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/content'],
  compatibilityDate: '2026-12-01',
  css: ['@fontsource-variable/mona-sans/wdth.css', '@fontsource-variable/hubot-sans/wdth.css', '~/assets/main.css'],
  // The look of the site (app/utils/look.ts) decides between light and dark.
  ui: { colorMode: false },
  fonts: { families: [{ name: 'Geist Mono', weights: ['400 600'], global: true }] },
  icon: { customCollections: [{ prefix: 'logo', dir: './public/images/logos' }], clientBundle: { scan: true, includeCustomCollections: false } },
  content: {
    experimental: { sqliteConnector: 'native' },
    build: { markdown: { toc: { depth: 3 }, highlight: { theme: { light: 'github-light-high-contrast', default: 'github-light-high-contrast', dark: 'github-dark' }, langs: ['typescript', 'java', 'kotlin', 'xml', 'yaml', 'json', 'bash'] } } },
  },
  experimental: { viewTransition: true, defaults: { nuxtLink: { trailingSlash: 'append' } } },
  app: { head: { link: [{ rel: 'icon', href: '/favicon.ico', sizes: '48x48' }, { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/images/favicons/favicon-96x96.png' }, { rel: 'apple-touch-icon', href: '/images/favicons/apple-touch-icon.png' }, { rel: 'manifest', href: '/site.webmanifest' }, { rel: 'webmention', href: 'https://webmention.io/www.maoudia.com/webmention' }, { rel: 'pingback', href: 'https://webmention.io/www.maoudia.com/xmlrpc' }] } },
  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: ['/', '/fr/', '/llms.txt', '/index.json', '/algolia.json', '/resume.json', '/.well-known/agent-skills/index.json', '/sitemap.xml', '/index.xml', '/fr/index.xml', '/blog/index.xml', '/fr/blog/index.xml', '/feed.json', '/fr/feed.json', ...new Set(tagFeeds), ...markdown],
    },
  },
  hooks: {
    // Every page also exists in French, under /fr.
    'pages:extend'(pages) {
      pages.push(...pages.map((page) => ({ ...page, name: `fr-${page.name}`, path: `/fr${page.path === '/' ? '' : page.path}` })))
    },
    'content:file:afterParse'({ file, content }) {
      content.minutes = Math.max(1, Math.round(String(file.body).split(/\s+/).length / 220))
    },
  },
})
