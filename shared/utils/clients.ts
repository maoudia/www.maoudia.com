// The clients of the MCP server: the page shows them as a picker, the Markdown version as a list.
const URL = `${site.url}/mcp`
const file = (value: unknown) => JSON.stringify(value, null, 2)
export const mcpClients = [
  { name: '', icon: 'i-lucide-plug', where: '', code: URL },
  { name: 'Claude Code', icon: 'i-simple-icons-claude', where: '', code: `claude mcp add --transport http moncef ${URL}` },
  { name: 'Codex', icon: 'i-simple-icons-openai', where: '', code: `codex mcp add moncef --url ${URL}` },
  { name: 'Cursor', icon: 'i-simple-icons-cursor', where: '~/.cursor/mcp.json', code: file({ mcpServers: { moncef: { url: URL } } }) },
  { name: 'Gemini CLI', icon: 'i-simple-icons-googlegemini', where: '', code: `gemini mcp add --transport http moncef ${URL}` },
  { name: 'OpenCode', icon: 'i-simple-icons-opencode', where: '', code: `opencode mcp add moncef --url ${URL}` },
  { name: 'VS Code, Copilot', icon: 'i-simple-icons-githubcopilot', where: '', code: `code --add-mcp '{"name":"moncef","type":"http","url":"${URL}"}'` },
]

/** The same list for a reader of the Markdown page. */
export const clientsMarkdown = (lang: Lang) => mcpClients.map(({ name, where, code }) => `**${name || text[lang].clients.any}**${where ? ` (${where})` : ''}\n\n\`\`\`\n${code}\n\`\`\``).join('\n\n')

export const educationMarkdown = (lang: Lang) => text[lang].education.map((one) => `- **${one.name}**, ${one.where}, ${one.when}`).join('\n')
