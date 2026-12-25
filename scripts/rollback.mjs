// Puts an earlier Cloudflare Pages deployment back: node scripts/rollback.mjs <deployment>. With --current, prints the live one.
const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, PROJECT: project } = process.env
const call = async (path, method = 'GET') => {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/pages/projects/${project}${path}`, { method, headers: { authorization: `Bearer ${token}` } })
  const body = await response.json()
  if (!body.success) throw new Error(`Cloudflare: ${JSON.stringify(body.errors)}`)
  return body.result
}
if (process.argv[2] === '--current') console.log((await call('')).canonical_deployment?.id ?? '')
else { await call(`/deployments/${process.argv[2]}/rollback`, 'POST'); console.log(`::error::The smoke test failed. Deployment ${process.argv[2]} is live again.`) }
