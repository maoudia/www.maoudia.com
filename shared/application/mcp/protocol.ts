// The words of the protocol: its versions, its errors, a request and an answer. Nothing here knows the site.
export const MODERN = '2026-07-28'
export const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']

export const ERROR = {
  parse: -32700,
  request: -32600,
  method: -32601,
  params: -32602,
  server: -32603,
  headers: -32020,
  version: -32022,
}

export type Fields = Record<string, unknown>
export interface Message {
  /** Sent back as it came. */
  id?: unknown
  method: string
  params: Fields
}
export interface Reply {
  result?: object
  error?: { code: number; message: string; data?: unknown }
}

/** What a client sends can be anything: what is not an object has no fields. */
export const fieldsOf = (value: unknown): Fields => (typeof value === 'object' && value ? (value as Fields) : {})

/** One JSON-RPC request, or nothing when it is not one. */
export function readMessage(value: unknown): Message | undefined {
  const { id, method, params } = fieldsOf(value)
  if (typeof method === 'string') return { id, method, params: fieldsOf(params) }
}

/** Only the clients of 2026 name their version in each request. */
export const versionOf = (params: Fields) => fieldsOf(params._meta)['io.modelcontextprotocol/protocolVersion']

export const fail = (code: number, message: string, data?: object): Reply => ({
  error: { code, message, ...(data && { data }) },
})
