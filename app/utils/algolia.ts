/** The pages Algolia finds, best first, one line per page. Throws when it cannot be reached. */
export async function searchAlgolia(query: string, lang: Lang) {
  const { app, key, index } = site.algolia
  const { hits } = await $fetch<{ hits: { url: string; _snippetResult?: { content?: { value: string } } }[] }>(
    `https://${app}-dsn.algolia.net/1/indexes/${index}/query`,
    {
      method: 'POST',
      timeout: 2500,
      retry: 0,
      headers: { 'x-algolia-application-id': app, 'x-algolia-api-key': key },
      body: JSON.stringify({
        query,
        hitsPerPage: 30,
        filters: `language:${lang}`,
        attributesToRetrieve: ['url'],
        attributesToSnippet: ['content:16'],
        highlightPreTag: '',
        highlightPostTag: '',
      }),
    },
  )
  const found = new Map<string, string>()
  for (const hit of hits) {
    const { pathname } = new URL(hit.url)
    if (!found.has(pathname)) found.set(pathname, hit._snippetResult?.content?.value ?? '')
  }
  return [...found].map(([path, snippet]) => ({ path, snippet }))
}
