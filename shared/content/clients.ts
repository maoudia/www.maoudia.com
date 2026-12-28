// The clients of the MCP server: the page shows them as a picker, the Markdown version as a list.
import { text } from './text.ts'
import { type Lang, site } from '../kernel/site.ts'

const URL = `${site.url}/mcp`
export const mcpClients = [
  { name: '', icon: 'i-lucide-plug', code: URL },
  { name: 'Claude Code', icon: 'i-simple-icons-claude', code: `claude mcp add --transport http moncef ${URL}` },
  { name: 'Codex', icon: 'i-simple-icons-openai', code: `codex mcp add moncef --url ${URL}` },
  { name: 'Grok Build', icon: 'i-lucide-square-terminal', code: `grok mcp add --transport http moncef ${URL}` },
  { name: 'Gemini CLI', icon: 'i-simple-icons-googlegemini', code: `gemini mcp add --transport http moncef ${URL}` },
  { name: 'OpenCode', icon: 'i-simple-icons-opencode', code: `opencode mcp add moncef --url ${URL}` },
  {
    name: 'VS Code, Copilot',
    icon: 'i-simple-icons-githubcopilot',
    code: `code --add-mcp '{"name":"moncef","type":"http","url":"${URL}"}'`,
  },
]

/** The same list for a reader of the Markdown page. */
export const clientsMarkdown = (lang: Lang) =>
  mcpClients.map(({ name, code }) => `**${name || text[lang].clients.any}**\n\n\`\`\`\n${code}\n\`\`\``).join('\n\n')
