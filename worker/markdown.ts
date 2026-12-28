// An agent that asks for Markdown gets the Markdown version of a page, at the address of the page.
import { rawOf } from '../shared/kernel/site.ts'

export interface Env {
  ASSETS: { fetch: (input: URL | Request) => Promise<Response> }
}

/** True when Markdown is accepted at least as much as HTML. Browsers never name it. */
export function wantsMarkdown(accept: string | null) {
  const weight = (type: string) => {
    const part = accept
      ?.split(',')
      .map((item) => item.trim().toLowerCase())
      .find((item) => item.split(';')[0]!.trim() === type)
    return part ? Number(part.match(/;\s*q=([\d.]+)/)?.[1] ?? 1) : 0
  }
  return weight('text/markdown') > 0 && weight('text/markdown') >= weight('text/html')
}

export async function page(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url)
  const isPage = (request.method === 'GET' || request.method === 'HEAD') && pathname.endsWith('/')
  if (isPage && wantsMarkdown(request.headers.get('accept'))) {
    const markdown = await env.ASSETS.fetch(new URL(rawOf(pathname), request.url))
    if (markdown.ok)
      return new Response(request.method === 'HEAD' ? null : markdown.body, {
        headers: {
          'content-type': 'text/markdown; charset=utf-8',
          vary: 'Accept',
          'cache-control': 'public, max-age=0, must-revalidate',
          'x-content-type-options': 'nosniff',
        },
      })
  }
  const response = await env.ASSETS.fetch(request)
  if (!isPage) return response
  const copy = new Response(response.body, response)
  copy.headers.append('vary', 'Accept')
  return copy
}
