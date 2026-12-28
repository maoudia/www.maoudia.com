// The MCP server of the site, without its transport: worker/mcp.ts serves it over HTTP.
// Speaks the stateless protocol (2026-07-28) and the earlier ones that start with "initialize".
import { capabilities, instructions, serverInfo } from './mcp/about.ts'
import { careerTools } from './mcp/career-tools.ts'
import { needTools } from './mcp/need-tools.ts'
import { pageTools } from './mcp/page-tools.ts'
import { prompts } from './mcp/prompts.ts'
import {
  ERROR,
  fail,
  fieldsOf,
  LEGACY,
  MODERN,
  versionOf,
  type Fields,
  type Message,
  type Reply,
} from './mcp/protocol.ts'
import { LONGEST, type SiteIndex } from './mcp/tool.ts'

export { serverCard } from './mcp/about.ts'
export { LEGACY, MODERN, type Message } from './mcp/protocol.ts'
export type { SiteIndex } from './mcp/tool.ts'

type Load = () => Promise<SiteIndex>

const tools = [...careerTools, ...pageTools, ...needTools]
const supported = [MODERN, ...LEGACY]
/** The answers that stay the same until the next release. */
const LASTING = new Set(['server/discover', 'tools/list', 'prompts/list'])

const initialize = ({ protocolVersion }: Fields): Reply => ({
  result: {
    protocolVersion: LEGACY.find((version) => version === protocolVersion) ?? LEGACY[0],
    capabilities,
    serverInfo,
    instructions,
  },
})

const discover = (params: Fields): Reply =>
  versionOf(params)
    ? { result: { supportedVersions: supported, capabilities, instructions } }
    : fail(ERROR.params, 'Missing protocol version in _meta')

const listTools = (): Reply => ({ result: { tools: tools.map(({ run, ...tool }) => tool) } })

async function callTool(params: Fields, load: Load): Promise<Reply> {
  const tool = tools.find(({ name }) => name === params.name)
  if (!tool) return fail(ERROR.params, `Unknown tool: ${params.name}`)
  const site = await load()
  try {
    return { result: { content: [{ type: 'text', text: tool.run(fieldsOf(params.arguments), site) }] } }
  } catch (error) {
    return { result: { content: [{ type: 'text', text: (error as Error).message }], isError: true } }
  }
}

const listPrompts = (): Reply => ({
  result: { prompts: prompts.map(({ write, argument, ...prompt }) => ({ ...prompt, arguments: [argument] })) },
})

function getPrompt(params: Fields): Reply {
  const prompt = prompts.find(({ name }) => name === params.name)
  if (!prompt) return fail(ERROR.params, `Unknown prompt: ${params.name}`)
  const given = fieldsOf(params.arguments)[prompt.argument.name]
  if (!given) return fail(ERROR.params, `Missing argument: ${prompt.argument.name}`)
  const text = prompt.write(String(given).slice(0, LONGEST))
  return { result: { description: prompt.description, messages: [{ role: 'user', content: { type: 'text', text } }] } }
}

const methods = new Map<string, (params: Fields, load: Load) => Reply | Promise<Reply>>([
  ['initialize', initialize],
  ['server/discover', discover],
  ['ping', () => ({ result: {} })],
  ['tools/list', listTools],
  ['tools/call', callTool],
  ['prompts/list', listPrompts],
  ['prompts/get', getPrompt],
])

/** What the clients of 2026 read around a result: who answers, and how long it can be kept. */
const modernResult = (result: object, lasting: boolean) => ({
  resultType: 'complete',
  ...result,
  ...(lasting && { ttlMs: 3_600_000, cacheScope: 'public' }),
  _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo },
})

/** Answers one JSON-RPC request. `load` is only called by the tools. */
export async function answer({ method, params }: Message, load: Load): Promise<Reply> {
  const version = versionOf(params)
  if (version && version !== MODERN)
    return fail(ERROR.version, 'Unsupported protocol version', { supported, requested: version })
  const run = methods.get(method)
  if (!run) return fail(ERROR.method, `Unknown method: ${method}`)
  const reply = await run(params, load)
  return version && reply.result ? { result: modernResult(reply.result, LASTING.has(method)) } : reply
}
