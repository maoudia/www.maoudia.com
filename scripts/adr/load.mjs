// The files behind the decisions: docs/adr.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parseAdr, renderIndex } from './lib.mjs'

const NOT_DECISIONS = ['README.md', 'template.md']
const pathOf = (file) => fileURLToPath(new URL(`../../docs/adr/${file}`, import.meta.url))

export const readDoc = (file) => (existsSync(pathOf(file)) ? readFileSync(pathOf(file), 'utf8') : '')
/** Refuses to write over a decision that exists. */
export const createDoc = (file, text) => writeFileSync(pathOf(file), text, { flag: 'wx' })

export const loadAdrs = () =>
  readdirSync(pathOf(''))
    .filter((file) => file.endsWith('.md') && !NOT_DECISIONS.includes(file))
    .sort()
    .map((file) => parseAdr(file, readDoc(file)))

export const writeIndex = () => writeFileSync(pathOf('README.md'), renderIndex(loadAdrs()))
