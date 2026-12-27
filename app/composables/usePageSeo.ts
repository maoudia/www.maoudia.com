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

export function usePageSeo({ title, description, other, og = 'home', home, article, markdown }: Seo) {
  const route = useRoute()
  const { lang, t } = useSite()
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
    ? {
        '@type': 'BlogPosting',
        headline: title,
        description,
        image,
        url,
        inLanguage: lang.value,
        datePublished: article.date,
        dateModified: article.updated ?? article.date,
        keywords: article.tags,
        author: person,
      }
    : home
      ? { ...person, description }
      : undefined
  useHead({
    htmlAttrs: { lang: lang.value },
    link: [
      { rel: 'canonical', href: url },
      ...(other
        ? [path, other].map((href) => ({ rel: 'alternate' as const, hreflang: langOf(href), href: site.url + href }))
        : []),
      ...(markdown ? [{ rel: 'alternate' as const, type: 'text/markdown', href: rawOf(path) }] : []),
      {
        rel: 'alternate',
        type: 'application/rss+xml',
        href: lang.value === 'fr' ? '/fr/index.xml' : '/index.xml',
        title: 'Moncef AOUDIA',
      },
      {
        rel: 'alternate',
        type: 'application/feed+json',
        href: lang.value === 'fr' ? '/fr/feed.json' : '/feed.json',
        title: 'Moncef AOUDIA',
      },
    ],
    script: data
      ? [{ type: 'application/ld+json', innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }) }]
      : [],
  })
  // The header links to the same page in the other language, or to its home page.
  useState('other').value = other ?? (lang.value === 'fr' ? '/' : '/fr/')
}
