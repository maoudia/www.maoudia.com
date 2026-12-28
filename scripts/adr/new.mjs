// Starts the next decision from docs/adr/template.md, and writes the index again. npm run adr:new -- "Short title"
import { fillTemplate, newFileName, nextNumber } from './lib.mjs'
import { createDoc, loadAdrs, readDoc, writeIndex } from './load.mjs'

const title = process.argv.slice(2).join(' ').trim()
if (!title) {
  console.error('Usage: npm run adr:new -- "Short title"')
  process.exit(1)
}
const file = newFileName(nextNumber(loadAdrs()), title)
createDoc(file, fillTemplate(readDoc('template.md'), title))
writeIndex()
console.log(`docs/adr/${file} is ready to fill in. Then: npm run adr:check`)
