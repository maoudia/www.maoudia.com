export function useSite() {
  const route = useRoute()
  const lang = computed(() => langOf(route.path))
  const t = computed(() => text[lang.value])
  /** Address of a page in the current language. */
  const to = (path = '') => `${lang.value === 'fr' ? '/fr' : ''}/${path}`
  const day = (date: string) =>
    new Intl.DateTimeFormat(lang.value === 'fr' ? 'fr-FR' : 'en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
      new Date(date),
    )
  return { lang, t, to, day }
}

export function useArticles() {
  return useAsyncData('articles', () =>
    queryCollection('content')
      .where('date', 'IS NOT NULL')
      .order('date', 'DESC')
      .select('path', 'title', 'description', 'date', 'updated', 'tags', 'cover', 'minutes', 'translation')
      .all(),
  )
}
export type Article = NonNullable<Awaited<ReturnType<typeof useArticles>>['data']['value']>[number]
