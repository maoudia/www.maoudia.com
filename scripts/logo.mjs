// Puts a product logo in public/images/logos, on the white tile of the radar and the diagrams.
// node scripts/logo.mjs kafka                          from github.com/homarr-labs/dashboard-icons
// node scripts/logo.mjs quarkus https://…/quarkus.svg  from anywhere else
import { writeFile } from 'node:fs/promises'

const [name, from = `https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/${name}.svg`] = process.argv.slice(2)
const answer = await fetch(from)
if (!answer.ok) throw new Error(`${from}: ${answer.status}`)
const svg = (await answer.text()).replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/g, '').trim()
const [open] = svg.match(/<svg[^>]*>/), get = (key) => open.match(new RegExp(`\\s${key}=["']([^"']*)["']`))?.[1]
const box = get('viewBox') ?? `0 0 ${parseFloat(get('width'))} ${parseFloat(get('height'))}`
const inner = open.replace(/\s(width|height|viewBox|x|y)=(["'])[^"']*\2/g, '').replace('<svg', `<svg x="17" y="17" width="62" height="62" viewBox="${box}"`)
await writeFile(`public/images/logos/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 96 96"><rect x="1" y="1" width="94" height="94" rx="21" fill="#fff" stroke="#0f172a" stroke-opacity=".12" stroke-width="1.5"/>${svg.replace(open, inner)}</svg>\n`)
