// https://github.com/modelcontextprotocol/experimental-ext-server-card/blob/main/docs/discovery.md
import { serverCard } from '../shared/application/mcp.ts'

export const card = () =>
  new Response(JSON.stringify(serverCard), {
    headers: {
      'content-type': 'application/mcp-server-card+json',
      'access-control-allow-origin': '*',
      'cache-control': 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
    },
  })
