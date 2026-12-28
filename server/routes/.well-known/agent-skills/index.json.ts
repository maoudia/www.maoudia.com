import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// https://github.com/cloudflare/agent-skills-discovery-rfc (draft 0.2.0). Runs at build time only.
export default defineEventHandler(() => {
  const url = '/.well-known/agent-skills/design-mcp-tools/SKILL.md'
  const file = readFileSync(`public${url}`)
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: 'design-mcp-tools',
        type: 'skill-md',
        url,
        description: file.toString().match(/^description: (.*)$/m)![1],
        digest: `sha256:${createHash('sha256').update(file).digest('hex')}`,
      },
    ],
  }
})
