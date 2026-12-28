import type { Passage } from '~/assistant/local-model'
import type { Fact } from '#shared/content/knowledge'

export interface GuideLink {
  title: string
  path: string
}
interface Found {
  facts: Fact[]
  pages: Passage[]
}

/** « And before? »: a short question goes on with the last one. */
function factsAfter(question: string, last?: string) {
  const facts = factsFor(question)
  return !facts.length && last && question.split(' ').length < 6 ? factsFor(`${last} ${question}`, 2) : facts
}
const pageOf = (path: string) => path.split('#')[0]

/** What the site knows about a question, without any model. */
export function useSiteAnswers() {
  const { lang, to } = useSite()
  const route = useRoute()
  const guide = computed(() => guideText[lang.value])

  async function find(question: string, last?: string): Promise<Found> {
    const pages = await siteIndex()
      .then((site) => passages(question, site.pages, lang.value, route.path))
      .catch(() => [])
    return { facts: factsAfter(question, last), pages }
  }
  /** The pages to read next, each one once: the one of the best fact, then the others. */
  function linksOf({ facts, pages }: Found): GuideLink[] {
    const first = facts.slice(0, 1).map((fact) => ({
      title: guide.value.more,
      path: to(typeof fact.to === 'string' ? fact.to : fact.to[lang.value]),
    }))
    return [...first, ...pages]
      .filter((link, i, all) => all.findIndex((one) => pageOf(one.path) === pageOf(link.path)) === i)
      .slice(0, first.length ? 2 : 3)
  }
  /** What is sure, when no model can put it into words. */
  function sureOf({ facts: [fact], pages }: Found) {
    if (fact) return fact[lang.value]
    return pages.length ? guide.value.pages : guide.value.none
  }
  return { find, linksOf, sureOf }
}
