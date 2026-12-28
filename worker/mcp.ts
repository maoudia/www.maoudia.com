// MCP over HTTP, without sessions: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
import { answer, MODERN, type Message, type SiteIndex } from '../shared/application/mcp.ts'
import { ERROR, readMessage, versionOf, type Reply } from '../shared/application/mcp/protocol.ts'
import type { Env } from './markdown.ts'

const LIMIT = 100_000
// Public and read-only, with no cookie or session: any site may call it, so no Origin is refused.
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-name, mcp-session-id',
  'cache-control': 'no-store',
}
const empty = (status: number) => new Response(null, { status, headers: cors })
const send = (status: number, id: unknown, reply: Reply) =>
  Response.json({ jsonrpc: '2.0', id, ...reply }, { status, headers: cors })
const refuse = (status: number, code: number, message: string, id: unknown = null) =>
  send(status, id, { error: { code, message } })

/** The 2026 protocol repeats parts of the body in headers. They have to agree. */
function mismatch(headers: Headers, { method, params }: Message) {
  const version = versionOf(params)
  if (!version && headers.get('mcp-protocol-version') !== MODERN) return
  const expected: Record<string, unknown> = {
    'MCP-Protocol-Version': version,
    'Mcp-Method': method,
    ...(['tools/call', 'prompts/get'].includes(method) && { 'Mcp-Name': params.name }),
  }
  for (const [name, value] of Object.entries(expected))
    if (headers.get(name) !== (value ?? null))
      return `Header mismatch: ${name} is '${headers.get(name)}' and the body says '${value}'`
}

/** Earlier clients read every error in the body, with a status of 200. */
function statusOf({ error }: Reply, modern: boolean) {
  if (error?.code === ERROR.version) return 400
  return modern && error?.code === ERROR.method ? 404 : 200
}

/** The request in the body, or the refusal to send back. */
async function read(request: Request): Promise<Message | Response> {
  const raw = await request.text()
  if (raw.length > LIMIT) return refuse(413, ERROR.request, 'The request is too large')
  try {
    return readMessage(JSON.parse(raw)) ?? refuse(400, ERROR.request, 'Send one JSON-RPC request')
  } catch {
    return refuse(400, ERROR.parse, 'Invalid JSON')
  }
}

async function reply(message: Message, request: Request, env: Env) {
  const load = async (): Promise<SiteIndex> => (await env.ASSETS.fetch(new URL('/index.json', request.url))).json()
  try {
    const said = await answer(message, load)
    return send(statusOf(said, !!versionOf(message.params)), message.id, said)
  } catch (error) {
    console.error(error)
    return refuse(500, ERROR.server, 'The server failed. Try again.', message.id)
  }
}

export async function mcp(request: Request, env: Env): Promise<Response> {
  if (request.method === 'OPTIONS') return empty(204)
  if (request.method !== 'POST')
    return new Response('This is an MCP server. Send POST requests, or read https://www.maoudia.com/connect/\n', {
      status: 405,
      headers: { ...cors, allow: 'POST, OPTIONS' },
    })
  const message = await read(request)
  if (message instanceof Response) return message
  if (message.id === undefined) return empty(202)
  const wrong = mismatch(request.headers, message)
  return wrong ? refuse(400, ERROR.headers, wrong, message.id) : reply(message, request, env)
}
