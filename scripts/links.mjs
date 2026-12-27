// Links from the content to other sites. Only an address that is really gone fails.
import { globSync, readFileSync } from 'node:fs'

const links = new Map()
for (const file of globSync('content/**/*.md'))
  for (const [, url] of readFileSync(file, 'utf8').matchAll(/(?:\]\(|to: )(https:\/\/[^\s)]+)/g))
    if (new URL(url).hostname !== 'www.maoudia.com') links.set(url, file)
const gone = []
const list = [...links]
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let next = list.pop(); next; next = list.pop()) {
      const [url, file] = next
      try {
        const { status } = await fetch(url, { signal: AbortSignal.timeout(20_000) })
        if (status === 404 || status === 410) gone.push(`${file}: ${status} ${url}`)
      } catch (error) {
        console.log(`no answer: ${url} (${error.cause?.code ?? error.name})`)
      }
    }
  }),
)
console.log(gone.length ? gone.join('\n') : `OK: ${links.size} links`)
process.exit(gone.length ? 1 : 0)
