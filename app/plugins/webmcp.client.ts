// WebMCP: tools for agents that run in the browser. https://webmachinelearning.github.io/webmcp/
interface ModelContext {
  registerTool?: (tool: {
    name: string
    description: string
    inputSchema: object
    annotations: { readOnlyHint: boolean }
    execute: (input?: Record<string, unknown>) => Promise<{ content: { type: 'text'; text: string }[] }>
  }) => void
}
type Holder = { modelContext?: ModelContext }

export default defineNuxtPlugin((nuxt) => {
  // The draft moved the entry point from navigator to document.
  const context = (document as Holder).modelContext ?? (navigator as Holder).modelContext
  if (!context?.registerTool) return
  for (const tool of agentTools) {
    context.registerTool({
      name: tool.name,
      description: tool.description,
      inputSchema: { type: 'object', properties: tool.properties, required: Object.keys(tool.properties) },
      annotations: { readOnlyHint: tool.readOnly },
      async execute(input?: Record<string, unknown>) {
        const result = await nuxt.runWithContext(() => tool.run(input ?? {}))
        // The person sees what the agent does.
        nuxt.runWithContext(() =>
          useToast().add({ title: `${text[langOf(location.pathname)].agentUsed} ${tool.name}`, icon: 'i-lucide-bot' }),
        )
        return { content: [{ type: 'text', text: typeof result === 'string' ? result : JSON.stringify(result) }] }
      },
    })
  }
})
