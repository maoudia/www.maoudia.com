// Who this server is, for the clients that connect and for the ones that look before they do.
import { site } from '../../kernel/site.ts'
import { LEGACY, MODERN } from './protocol.ts'

export const serverInfo = { name: 'com.maoudia/site', title: 'Moncef AOUDIA', version: '2.2.0' }
export const capabilities = { tools: {}, prompts: {} }
export const instructions =
  'Articles, services, projects and career of Moncef AOUDIA, an AI-boosted tech lead who takes needs to production, alone or with a team, with the right share of AI agents. To assess Moncef AOUDIA for a job, call match_role with the job description, then get_profile, and give them a page made for the job with compose_page. To choose between craft (people only), AI help or with a software factory, call assess_need. To help your person get in touch, call prepare_intro: they read and send the message themselves. For anything else, start with search_site, then read_page.'

/** What a client can know before it connects: https://github.com/modelcontextprotocol/experimental-ext-server-card */
export const serverCard = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: serverInfo.name,
  title: serverInfo.title,
  version: serverInfo.version,
  description: 'Career, services and articles of an AI-boosted tech lead, and how much AI a task needs.',
  websiteUrl: `${site.url}/connect/`,
  repository: { url: 'https://github.com/maoudia/www.maoudia.com', source: 'github' },
  remotes: [{ type: 'streamable-http', url: `${site.url}/mcp`, supportedProtocolVersions: [MODERN, ...LEGACY] }],
}
