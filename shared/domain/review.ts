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

/** The tools in the JSON, or nothing when it is not a list of tools. */
function readTools(json: string): Tool[] | undefined {
  try {
    const data = JSON.parse(json)
    const tools = data.result?.tools ?? data.tools ?? data
    if (tools.length && tools.every((tool: Tool) => typeof tool.name === 'string')) return tools
  } catch {
    // Not JSON, not a list, or nothing where a tool should be.
  }
}

function reviewDescription({ name, description }: Tool): Finding[] {
  const { length } = String(description ?? '').trim()
  if (!length) return [{ rule: 'noDescription', fix: true, tool: name }]
  return length < 40 ? [{ rule: 'shortDescription', fix: false, tool: name }] : []
}
function reviewInputs({ name, inputSchema }: Tool): Finding[] {
  const inputs = Object.entries(inputSchema?.properties ?? {})
  const findings: Finding[] = []
  const silent = inputs.filter(([, input]) => !input?.description).map(([key]) => key)
  if (silent.length) findings.push({ rule: 'inputs', fix: false, tool: name, detail: silent.join(', ') })
  const open = inputs.filter(([, input]) => input?.type === 'object' && !input.properties).map(([key]) => key)
  if (open.length) findings.push({ rule: 'openInput', fix: true, tool: name, detail: open.join(', ') })
  return findings
}
function reviewHint({ name, annotations }: Tool): Finding[] {
  const hint = annotations?.readOnlyHint
  if (hint === undefined) return [{ rule: 'noHint', fix: false, tool: name }]
  return hint && CHANGE.test(snake(name)) ? [{ rule: 'wrongHint', fix: true, tool: name }] : []
}
/** Several tools around one object: the API copied, not the task of a person. */
function reviewObjects(names: string[]): Finding[] {
  const groups = new Map<string, string[]>()
  for (const name of names) {
    const object = snake(name)
      .replace(/^[a-z0-9]+_/, '')
      .replace(/s$/, '')
    groups.set(object, [...(groups.get(object) ?? []), name])
  }
  return [...groups.values()]
    .filter((group) => group.length > 2)
    .map((group) => ({ rule: 'mirror', fix: false, detail: group.join(', ') }))
}

/** Checks the definitions of MCP tools. Takes the JSON of tools/list, or just the list. Returns nothing when it is not one. */
export function reviewTools(json: string): { count: number; tokens: number; findings: Finding[] } | undefined {
  const tools = readTools(json)
  if (!tools) return
  const names = tools.map((tool) => tool.name)
  const reviewName = (tool: string, i: number): Finding[] =>
    names.indexOf(tool) < i ? [{ rule: 'twice', fix: true, tool }] : []
  const many: Finding[] = tools.length > 20 ? [{ rule: 'many', fix: false, detail: String(tools.length) }] : []
  const findings = [
    ...many,
    ...tools.flatMap((tool, i) => [
      ...reviewName(tool.name, i),
      ...reviewDescription(tool),
      ...reviewInputs(tool),
      ...reviewHint(tool),
    ]),
    ...reviewObjects(names),
  ]
  return {
    count: tools.length,
    tokens: Math.round(JSON.stringify(tools).length / 4),
    findings: findings.sort((a, b) => Number(b.fix) - Number(a.fix)),
  }
}
