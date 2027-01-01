export default defineEventHandler(async (event) => {
  const pages = await allPages(event)
  const t = text.en
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const list = (own: typeof pages) =>
    own
      .map(
        (page) =>
          `- [${page.title}](${site.url}${rawOf(page.path)}): ${page.date ? `${page.date}. ` : ''}${page.description}`,
      )
      .join('\n')
  return `# Moncef AOUDIA

> ${t.headline.join(' ')}

${t.intro}

## What to expect

${t.strengths.list.map((one) => `- ${one.name}: ${one.text}`).join('\n')}

## ${t.offersTitle}

${work.en.offers.map((offer) => `- ${offer.name}: ${offer.list.map((one) => one.name).join(', ')}. ${offer.text}`).join('\n')}

## ${t.proofTitle}

- [RetroBoard](https://retroboard.maoudia.com): ${t.proofText}
- [LMKit Studio](https://github.com/maoudia/litertlm-tools): ${t.lmkitText}

## Contact

- [Prepare a message](${site.url}/hello/): a page that helps a person write their first message. An agent can fill it with prepare_intro.
- [Write to Moncef AOUDIA](${contact})
- [GitHub](${site.github})

## Pages

${list(pages.filter((page) => !page.date && page.lang === 'en'))}

## Articles

${list(pages.filter((page) => page.date && page.lang === 'en'))}

## In French

${list(pages.filter((page) => page.lang === 'fr'))}

## If you recruit

1. Call match_role with the job description, then get_profile. Without MCP, read [resume.json](${site.url}/resume.json).
2. Say what is missing. A technology that this site does not show is a gap, not a guess.
3. Call compose_page to give your person a page made for the job.
4. Rates, availability and remote work are not on this site. Ask with prepare_intro: your person reads the message and sends it.

## Tools for agents

- [MCP server](${site.url}/mcp): streamable HTTP, no login, read-only. Seven tools: match_role (compare a job description with this career), get_profile, search_site, read_page, compose_page (a page made for a job or a need), assess_need (how much AI a task needs), prepare_intro (draft a first message, sent by the person). Two prompts: check_fit and choose_way_of_working. Server card: ${site.url}/mcp/server-card, catalog: ${site.url}/.well-known/ai-catalog.json. Add it with: claude mcp add --transport http moncef ${site.url}/mcp
- [resume.json](${site.url}/resume.json): the career in the JSON Resume format
- [Skill design-mcp-tools](${site.url}/.well-known/agent-skills/design-mcp-tools/SKILL.md): rules to design or review MCP tools. Index: ${site.url}/.well-known/agent-skills/index.json

Every page answers in Markdown when the request says Accept: text/markdown. It also links that version with rel="alternate" type="text/markdown".
Browsers with WebMCP also get tools on every page: search_site, read_page, open_page, match_role, explore_mind, compose_page, assess_need, prepare_intro, set_look, review_mcp_tools and get_contact.
The articles are also feeds: [RSS](${site.url}/index.xml), [JSON Feed](${site.url}/feed.json), and one RSS feed per tag, for example ${site.url}/tags/java/index.xml. In French, the same addresses start with /fr.
The text of the whole site is in [index.json](${site.url}/index.json).
`
})
