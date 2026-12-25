import { globSync } from 'node:fs'

// Addresses of the former site that have no page of their own any more.
const moved: Record<string, string> = Object.fromEntries(['', '/fr'].flatMap((p) => [
  ...['/author/', '/author/moncef-aoudia/'].map((from) => [p + from, `${p}/about/`]),
  ...['/categories/', '/categories/reactive-programming/', '/categories/tutorial/', '/series/', '/series/mongodb-reactive-cli/', '/tags/'].map((from) => [p + from, `${p}/blog/`]),
  ...['/page/', '/offline/'].map((from) => [p + from, `${p}/`]),
]))

// The Markdown version of every page. The crawler only follows links to pages, so they are listed here.
const markdown = globSync('content/**/*.md', { cwd: import.meta.dirname }).map((file) => file.replace(/^content\/(en\/)?/, '/raw/'))

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/content'],
  compatibilityDate: '2026-12-01',
  css: ['~/assets/main.css'],
  colorMode: { preference: 'light', fallback: 'light' },
  fonts: { families: [{ name: 'Geist', weights: ['400 800'], global: true }, { name: 'Geist Mono', weights: ['400 600'], global: true }] },
  icon: { clientBundle: { scan: true } },
  content: {
    experimental: { sqliteConnector: 'native' },
    build: { markdown: { toc: { depth: 3 }, highlight: { theme: { light: 'github-light-high-contrast', default: 'github-light-high-contrast', dark: 'github-dark' }, langs: ['typescript', 'java', 'kotlin', 'xml', 'yaml', 'json', 'bash'] } } },
  },
  experimental: { viewTransition: true, defaults: { nuxtLink: { trailingSlash: 'append' } } },
  app: { head: { link: [{ rel: 'icon', href: '/favicon.ico' }, { rel: 'apple-touch-icon', href: '/images/favicons/apple-touch-icon-180x180.webp' }] } },
  routeRules: Object.fromEntries(Object.entries(moved).map(([from, to]) => [from, { redirect: { to, statusCode: 301 } }])),
  nitro: {
    prerender: {
      crawlLinks: true,
      failOnError: true,
      routes: ['/', '/fr/', '/llms.txt', '/index.json', '/.well-known/agent-skills/index.json', '/sitemap.xml', '/index.xml', '/fr/index.xml', '/blog/index.xml', '/fr/blog/index.xml', ...markdown, ...Object.keys(moved)],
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
