// Checks a running site: node scripts/smoke.mjs https://www.maoudia.com
const base = process.argv[2]?.replace(/\/$/, '')
if (!base) {
  console.error('Usage: node scripts/smoke.mjs <address>')
  process.exit(1)
}

const get = (path, options) =>
  fetch(base + path, { redirect: 'manual', signal: AbortSignal.timeout(10_000), ...options })
const mcp = (body, headers = {}) =>
  get('/mcp', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, ...body }),
  })
const checks = {
  'the home page': async () => (await (await get('/')).text()).includes('<h1'),
  'the French home page': async () => (await (await get('/fr/')).text()).includes('lang="fr"'),
  'security headers': async () => (await get('/')).headers.get('content-security-policy')?.includes('frame-ancestors'),
  'Markdown for agents': async () => {
    const response = await get('/about/', { headers: { accept: 'text/markdown' } })
    return (
      response.headers.get('content-type')?.startsWith('text/markdown') &&
      response.headers.get('vary')?.toLowerCase().includes('accept') &&
      (await response.text()).startsWith('# ')
    )
  },
  'HTML for browsers': async () =>
    (await get('/about/', { headers: { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' } })).headers
      .get('content-type')
      ?.startsWith('text/html'),
  'old addresses': async () => {
    const response = await get('/author/moncef-aoudia/')
    return response.status === 301 && response.headers.get('location')?.endsWith('/about/')
  },
  'a missing page': async () => (await get('/no-such-page/')).status === 404,
  'the MCP server': async () =>
    (await (await mcp({ method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } })).json())
      .result.serverInfo.name === 'com.maoudia/site',
  'the server card': async () => (await (await get('/mcp/server-card')).json()).remotes[0].type === 'streamable-http',
  'a call of match_role': async () =>
    (
      await (
        await mcp({ method: 'tools/call', params: { name: 'match_role', arguments: { job: 'Java, Kafka and AWS' } } })
      ).json()
    ).result.content[0].text.includes('- AWS'),
}

let failed = 0
for (const [name, check] of Object.entries(checks)) {
  let ok = false
  let why = ''
  // A new deployment takes a moment to reach every server.
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    if (attempt) await new Promise((resolve) => setTimeout(resolve, 4000))
    try {
      ok = !!(await check())
    } catch (error) {
      why = ` (${error.message})`
    }
  }
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : why}`)
  if (!ok) failed++
}
process.exit(failed ? 1 : 0)
