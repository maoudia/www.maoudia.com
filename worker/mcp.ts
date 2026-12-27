// MCP over HTTP, without sessions: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
import { answer, MODERN, type Message, type SiteIndex } from '../shared/application/mcp.ts'
import type { Env } from './markdown.ts'

const LIMIT = 100_000
// Public and read-only, with no cookie or session: any site may call it, so no Origin is refused.
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id',
  'cache-control': 'no-store',
}
const send = (status: number, body?: object) =>
  body
    ? Response.json({ jsonrpc: '2.0', ...body }, { status, headers: cors })
    : new Response(null, { status, headers: cors })
const refuse = (status: number, code: number, message: string, id: Message['id'] | null = null) =>
  send(status, { id, error: { code, message } })

/** The 2026 protocol repeats parts of the body in headers. They have to agree. */
function mismatch(headers: Headers, { method, params }: Message) {
  const version = params?._meta?.['io.modelcontextprotocol/protocolVersion']
  if (!version && headers.get('mcp-protocol-version') !== MODERN) return
  const expected: Record<string, string | undefined> = {
    'MCP-Protocol-Version': version,
    'Mcp-Method': method,
    ...(['tools/call', 'prompts/get'].includes(method) && { 'Mcp-Name': params?.name }),
  }
  for (const [name, value] of Object.entries(expected))
    if (headers.get(name) !== (value ?? null))
      return `Header mismatch: ${name} is '${headers.get(name)}' and the body says '${value}'`
}

export async function mcp(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') return send(204)
  if (request.method !== 'POST')
    return new Response('This is an MCP server. Send POST requests, or read https://www.maoudia.com/connect/\n', {
      status: 405,
      headers: { ...cors, allow: 'POST, OPTIONS' },
    })
  const raw = await request.text()
  if (raw.length > LIMIT) return refuse(413, -32600, 'The request is too large')
  let message: Message
  try {
    message = JSON.parse(raw)
  } catch {
    return refuse(400, -32700, 'Invalid JSON')
  }
  if (typeof message?.method !== 'string') return refuse(400, -32600, 'Send one JSON-RPC request')
  if (message.id === undefined) return send(202)
  const wrong = mismatch(request.headers, message)
  if (wrong) return refuse(400, -32020, wrong, message.id)
  try {
    const reply = await answer(
      message,
      async () => (await env.ASSETS.fetch(new URL('/index.json', request.url))).json() as Promise<SiteIndex>,
    )
    const modern = !!message.params?._meta?.['io.modelcontextprotocol/protocolVersion']
    const status = reply.error?.code === -32022 ? 400 : modern && reply.error?.code === -32601 ? 404 : 200
    return send(status, { id: message.id, ...reply })
  } catch (error) {
    console.error(error)
    return refuse(500, -32603, 'The server failed. Try again.', message.id)
  }
}
