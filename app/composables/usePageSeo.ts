interface Seo {
  title: string
  description: string
  other?: string
  og?: string
  home?: boolean
  article?: { date: string; updated?: string; tags: string[] }
  markdown?: boolean
}

const person = {
  '@type': 'Person',
  '@id': `${site.url}/#moncef`,
  name: 'Moncef AOUDIA',
  url: `${site.url}/`,
  image: `${site.url}/images/favicons/icon-512.png`,
  jobTitle: text.en.role,
  address: { '@type': 'PostalAddress', addressLocality: 'Lille', addressCountry: 'FR' },
  knowsAbout: [
    'AI agents',
    'Model Context Protocol',
    'Software architecture',
    'Post-quantum cryptography',
    'Java',
    'Kotlin',
    'Rust',
    'Spring Boot',
    'Quarkus',
    'Kubernetes',
  ],
  email: site.email,
  worksFor: {
    '@type': 'Organization',
    name: 'MAIDAF',
    foundingDate: '2024',
    address: { '@type': 'PostalAddress', addressLocality: 'Lille', addressCountry: 'FR' },
  },
  sameAs: [site.github, site.linkedin, ...site.profiles],
}

/** The home page in the other language. */
const otherHome = { en: '/fr/', fr: '/' }

const articleData = ({ date, updated, tags }: NonNullable<Seo['article']>, page: Record<string, string>) => ({
  '@type': 'BlogPosting',
  ...page,
  datePublished: date,
  dateModified: updated ?? date,
  keywords: tags,
  author: person,
})
const languageLinks = (path: string, other?: string) =>
  other
    ? [path, other].map((href) => ({ rel: 'alternate' as const, hreflang: langOf(href), href: site.url + href }))
    : []
const feedLinks = (to: (path: string) => string) => [
  { rel: 'alternate' as const, type: 'application/rss+xml', href: to('index.xml'), title: 'Moncef AOUDIA' },
  { rel: 'alternate' as const, type: 'application/feed+json', href: to('feed.json'), title: 'Moncef AOUDIA' },
]

export function usePageSeo({ title, description, other, og = 'home', home, article, markdown }: Seo) {
  const route = useRoute()
  const { lang, t, to } = useSite()
  const path = route.path.replace(/\/*$/, '/')
  const url = site.url + path
  const image = `${site.url}/og/${og}.png`
  useSeoMeta({
    title: home ? `Moncef AOUDIA | ${t.value.tagline}` : `${title} | Moncef AOUDIA`,
    description,
    // Giscus finds the discussion of an article by its og:title: keep it equal to the title.
    ogTitle: title,
    ogDescription: description,
    ogUrl: url,
    ogImage: image,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogType: article ? 'article' : 'website',
    ogSiteName: 'Moncef AOUDIA',
    ogLocale: lang.value === 'fr' ? 'fr_FR' : 'en_US',
    twitterCard: 'summary_large_image',
    twitterCreator: '@AoudiaMoncef',
  })
  const data = article
    ? articleData(article, { headline: title, description, image, url, inLanguage: lang.value })
    : home && { ...person, description }
  useHead({
    htmlAttrs: { lang: lang.value },
    link: [
      { rel: 'canonical', href: url },
      ...languageLinks(path, other),
      ...(markdown ? [{ rel: 'alternate' as const, type: 'text/markdown', href: rawOf(path) }] : []),
      ...feedLinks(to),
    ],
    script: data
      ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }) }]
      : [],
  })
  // The header links to the same page in the other language, or to its home page.
  useState('other').value = other ?? otherHome[lang.value]
}
