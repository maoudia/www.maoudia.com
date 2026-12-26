// The one Worker of the site: the static pages, their Markdown version, and the MCP server.
import { card } from './card.ts'
import { page, type Env } from './markdown.ts'
import { mcp } from './mcp.ts'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname, hostname } = new URL(request.url)
    if (pathname === '/mcp') return mcp(request, env)
    if (pathname === '/mcp/server-card') return card()
    const response = await page(request, env)
    // A preview must not compete with the site in search engines.
    if (!hostname.endsWith('.workers.dev')) return response
    const copy = new Response(response.body, response)
    copy.headers.set('x-robots-tag', 'noindex')
    return copy
  },
}
