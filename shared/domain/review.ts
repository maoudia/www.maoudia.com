export type Rule =
  'many' | 'mirror' | 'twice' | 'noDescription' | 'shortDescription' | 'inputs' | 'openInput' | 'noHint' | 'wrongHint'
export interface Finding {
  rule: Rule
  fix: boolean
  tool?: string
  detail?: string
}
interface Schema {
  type?: string
  description?: string
  properties?: Record<string, Schema>
}
interface Tool {
  name: string
  description?: string
  inputSchema?: Schema
  annotations?: { readOnlyHint?: boolean }
}

const CHANGE =
  /(^|_)(add|cancel|create|delete|edit|move|pay|post|publish|refund|remove|rename|send|set|update|write)(_|$)/
const snake = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[-./\s]/g, '_')
    .toLowerCase()

/** Checks the definitions of MCP tools. Takes the JSON of tools/list, or just the list. Returns nothing when it is not one. */
export function reviewTools(json: string): { count: number; tokens: number; findings: Finding[] } | undefined {
  let tools: Tool[]
  try {
    const data = JSON.parse(json)
    tools = data?.result?.tools ?? data?.tools ?? data
  } catch {
    return
  }
  if (!Array.isArray(tools) || !tools.length || !tools.every((tool) => tool && typeof tool.name === 'string')) return

  const findings: Finding[] = []
  if (tools.length > 20) findings.push({ rule: 'many', fix: false, detail: String(tools.length) })
  const objects = new Map<string, string[]>()
  const names = new Set<string>()
  for (const tool of tools) {
    const name = snake(tool.name)
    const object = name.replace(/^[a-z0-9]+_/, '').replace(/s$/, '')
    objects.set(object, [...(objects.get(object) ?? []), tool.name])
    if (names.has(tool.name)) findings.push({ rule: 'twice', fix: true, tool: tool.name })
    names.add(tool.name)

    const description = String(tool.description ?? '').trim()
    if (!description) findings.push({ rule: 'noDescription', fix: true, tool: tool.name })
    else if (description.length < 40) findings.push({ rule: 'shortDescription', fix: false, tool: tool.name })

    const inputs = Object.entries(tool.inputSchema?.properties ?? {})
    const silent = inputs.filter(([, input]) => !input?.description).map(([key]) => key)
    if (silent.length) findings.push({ rule: 'inputs', fix: false, tool: tool.name, detail: silent.join(', ') })
    const open = inputs.filter(([, input]) => input?.type === 'object' && !input.properties).map(([key]) => key)
    if (open.length) findings.push({ rule: 'openInput', fix: true, tool: tool.name, detail: open.join(', ') })

    const hint = tool.annotations?.readOnlyHint
    if (hint === undefined) findings.push({ rule: 'noHint', fix: false, tool: tool.name })
    else if (hint && CHANGE.test(name)) findings.push({ rule: 'wrongHint', fix: true, tool: tool.name })
  }
  for (const group of objects.values())
    if (group.length > 2) findings.push({ rule: 'mirror', fix: false, detail: group.join(', ') })
  return {
    count: tools.length,
    tokens: Math.round(JSON.stringify(tools).length / 4),
    findings: findings.sort((a, b) => Number(b.fix) - Number(a.fix)),
  }
}
