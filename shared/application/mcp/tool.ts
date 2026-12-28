// What a tool is made of. Every tool here only reads.
import type { MindRole } from '../../domain/mind.ts'
import type { Fields } from './protocol.ts'

/** The content of /index.json, written at build time. */
export interface SiteIndex {
  contact: string
  roles: MindRole[]
  pages: { title: string; url: string; lang: string; description: string; date?: string; text: string }[]
}
export interface Tool {
  name: string
  annotations: { readOnlyHint: boolean; openWorldHint: boolean }
  description: string
  inputSchema: { type: 'object'; properties: object; required?: string[] }
  /** The answer, in text. An error it throws is read by the agent, so its message says what to do next. */
  run: (input: Fields, site: SiteIndex) => string
}

/** The longest text a tool or a prompt reads. */
export const LONGEST = 20_000
export const annotations = { readOnlyHint: true, openWorldHint: false }
export const oneText = (name: string, description: string): Tool['inputSchema'] => ({
  type: 'object',
  properties: { [name]: { type: 'string', description } },
  required: [name],
})
