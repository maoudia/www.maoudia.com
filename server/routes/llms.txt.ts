export default defineEventHandler(async (event) => {
  const pages = await allPages(event)
  const t = text.en
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const line = (page: (typeof pages)[number]) => `- [${page.title}](${site.url}${rawOf(page.path)}): ${page.date ? `${page.date}. ` : ''}${page.description}`
  return `# Moncef Aoudia

> ${t.headline.join(' ')}

${t.intro}

## ${t.offersTitle}

${t.offers.map((offer) => `- ${offer.name}: ${offer.text}`).join('\n')}

## ${t.proofTitle}

- [RetroBoard](https://retroboard.maoudia.com): ${t.proofText}
- [LMKit Studio](https://github.com/maoudia/litertlm-tools): ${t.lmkitText}

## ${t.rangeTitle}

${t.range.map((part) => `- ${part.name}: ${part.text}`).join('\n')}
${t.numbers.map((number) => `- ${number.value} ${number.text}`).join('\n')}

## Contact

- [Write to Moncef](${contact})
- [GitHub](${site.github})

## Pages

${pages.filter((page) => !page.date && page.lang === 'en').map(line).join('\n')}

## Articles

${pages.filter((page) => page.date && page.lang === 'en').map(line).join('\n')}

## In French

${pages.filter((page) => page.lang === 'fr').map(line).join('\n')}

## For agents in the browser

Every page links its Markdown version with rel="alternate" type="text/markdown".
Browsers with WebMCP also get four tools: search_site, read_page, open_page and get_contact.
The text of the whole site is in [index.json](${site.url}/index.json).
`
})
