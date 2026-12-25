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

## Contact

- [Write to Moncef](${contact})
- [GitHub](${site.github})

## Pages

${pages.filter((page) => !page.date && page.lang === 'en').map(line).join('\n')}

## Articles

${pages.filter((page) => page.date && page.lang === 'en').map(line).join('\n')}

## In French

${pages.filter((page) => page.lang === 'fr').map(line).join('\n')}

## Tools for agents

- [MCP server](${site.url}/mcp): streamable HTTP, no login, read-only. Four tools: match_role (compare a job description with this career), get_profile, search_site, read_page. Add it with: claude mcp add --transport http moncef ${site.url}/mcp
- [resume.json](${site.url}/resume.json): the career in the JSON Resume format
- [Skill design-mcp-tools](${site.url}/.well-known/agent-skills/design-mcp-tools/SKILL.md): rules to design or review MCP tools. Index: ${site.url}/.well-known/agent-skills/index.json

Every page answers in Markdown when the request says Accept: text/markdown. It also links that version with rel="alternate" type="text/markdown".
Browsers with WebMCP also get tools on every page: search_site, read_page, open_page, match_role, set_look, review_mcp_tools and get_contact.
The text of the whole site is in [index.json](${site.url}/index.json).
`
})
