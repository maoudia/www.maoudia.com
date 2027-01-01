// An interface made for one visitor. A model, or a few rules without one, picks the blocks and their order. It never writes a fact: each block shows what this site already says.
import { LABS } from '../../shared/domain/blocks.ts'
import { LOBES, recall, type Lobe, type MindRole } from '../../shared/domain/mind.ts'
import { cleanLook, materials, type Look } from '../utils/look.ts'

export type LabId = (typeof LABS)[number]
export type Block =
  | { kind: 'lab'; id: LabId }
  | { kind: 'role'; id: string }
  | { kind: 'strengths'; lobe: Lobe }
  | { kind: 'tools'; names: string[] }
  | { kind: 'timeline' }
  | { kind: 'contact' }
  | { kind: 'look'; look: Partial<Look> }
export type ComposerRole = MindRole & { id: string }
/** More blocks than this is a page, not an answer. */
export const MOST = 6
const MOST_TOOLS = 10

const plain = (value: string) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
/** Two blocks with the same key are the same block. */
export const keyOf = (block: Block) => {
  if (block.kind === 'lab' || block.kind === 'role') return `${block.kind} ${block.id}`
  return block.kind === 'strengths' ? `strengths ${block.lobe}` : block.kind
}

type Sent = Record<string, unknown>
function cleanTools({ names }: Sent, roles: ComposerRole[]): Block | undefined {
  if (!Array.isArray(names)) return
  const known = new Map(roles.flatMap(({ stack }) => stack.map((name) => [plain(name), name])))
  const kept = [...new Set(names.flatMap((name) => known.get(plain(String(name))) ?? []))].slice(0, MOST_TOOLS)
  return kept.length ? { kind: 'tools', names: kept } : undefined
}
/** Only what a page may wear: never the motion nor the size of the text, which belong to the person. */
function cleanDress(input: Sent): Block | undefined {
  const { material, hour, hue } = cleanLook(input)
  const look = Object.fromEntries(Object.entries({ material, hour, hue }).filter(([, value]) => value !== undefined))
  return Object.keys(look).length ? { kind: 'look', look } : undefined
}
const CLEAN = new Map<unknown, (input: Sent, roles: ComposerRole[]) => Block | undefined>([
  ['timeline', () => ({ kind: 'timeline' })],
  ['contact', () => ({ kind: 'contact' })],
  ['lab', ({ id }) => (LABS.includes(id as LabId) ? { kind: 'lab', id: id as LabId } : undefined)],
  ['role', ({ id }, roles) => (roles.some((role) => role.id === id) ? { kind: 'role', id: id as string } : undefined)],
  ['strengths', ({ lobe }) => (LOBES.includes(lobe as Lobe) ? { kind: 'strengths', lobe: lobe as Lobe } : undefined)],
  ['tools', cleanTools],
  ['look', cleanDress],
])
/** A block the site can draw, or nothing. Whatever a model or an agent sends goes through here. */
export function cleanBlock(value: unknown, roles: ComposerRole[]) {
  const input = (value ?? {}) as Sent
  return CLEAN.get(input.kind)?.(input, roles)
}
/** Valid blocks, each one once: the look first, which does not count, and the message last. */
export function cleanBlocks(values: unknown[], roles: ComposerRole[]) {
  const seen = new Map<string, Block>()
  for (const value of values) {
    const block = cleanBlock(value, roles)
    if (block && !seen.has(keyOf(block))) seen.set(keyOf(block), block)
  }
  const all = [...seen.values()]
  const pick = (test: (kind: Block['kind']) => boolean) => all.filter(({ kind }) => test(kind))
  const last = pick((kind) => kind === 'contact')
  const middle = pick((kind) => kind !== 'look' && kind !== 'contact')
  return [...pick((kind) => kind === 'look'), ...middle.slice(0, MOST - last.length), ...last]
}
/** The blocks that a link names, in its order: someone chose them, so there is no limit. An unknown name is left out. */
export const blocksNamed = (names: string[], need: string, roles: ComposerRole[]) =>
  [...new Set(names)].flatMap((name) => {
    const [kind, id] = name.split(' ')
    const tools = kind === 'tools' ? recall(need, roles).found.map(({ skill }) => skill) : []
    return cleanBlock({ kind, id, lobe: id, names: tools }, roles) ?? []
  })
/** A small model often adds a sentence of its own, which breaks the JSON: the names of the blocks are kept, the sentence is not. */
const rescue = (broken: string) =>
  [...broken.matchAll(/"kind"\s*:\s*"(\w+)"(?:\s*,\s*"(id|lobe)"\s*:\s*"([\w-]+)")?/g)].map(([, kind, key, value]) => ({
    kind,
    ...(key && { [key]: value }),
  }))
/** The objects already whole in what a model writes: one per line, in a list or inside a code fence. A half one waits. */
export function objectsIn(text: string): unknown[] {
  return [...text.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').matchAll(/\{[^{}]*\}/g)].flatMap(([one]) => {
    try {
      return [JSON.parse(one) as unknown]
    } catch {
      return rescue(one)
    }
  })
}

/** The words that call a simulation, without accents. */
const CALLS: Record<LabId, RegExp> = {
  address: /\b(adress|telecom|fibre|fiber|internet|operat|eligib|reseau|geo)/,
  payment: /\b(pa(y|ie)|abonne|subscri|factur|invoice|banque|bank|fintech|carte|card)/,
  order: /\b(order|command|e-?commerce|magasin|retail|stock|livraison|deliver|panier|cart|distribution)/,
  price: /\b(pri(x|ce|cing)|marge|margin|profit|tarif|simul)/,
  chain: /\b(blockchain|web3|rust|distribu(ted|e)|noeud|node|p2p|grpc)/,
}
/** The first one that answers wins. */
const AREAS: Partial<Record<Lobe, RegExp>> = {
  agents: /\b(ia|ai|agent|llm|mcp|genai|gener)/,
  people: /\b(lead|team|equipe|mentor|manage|accompagn|recrut|hir)/,
  agile: /\b(agil|scrum|qualit|test|methode|method)/,
  platform: /\b(cloud|kubernetes|devops|plateforme|platform|securi|infra)/,
  value: /\b(produit|product|client|customer|metier|business|valeur|value|idee|idea)/,
}
const CAREER = /\b(career|carriere|cv|resume|experience|recrut|recruit|embauch|hir)/
const NIGHT = /\b(sombre|dark|nuit|night)\b/
const MATERIALS: Record<Look['material'], RegExp> = {
  glass: /\b(verre|glass|transparent)/,
  soft: /\b(relief|doux|douce|soft)\b/,
  matte: /\b(mat|matte|papier|paper|minimal)/,
}
/** « Build me a page about »: the order itself says nothing about the need, and « build » is in many roles. */
const ORDER =
  /^\W*(?:\S+\s+)?(?:compose|build|generate|create|make|design|construi|g[ée]n[èe]re|cr[ée]e|fabrique|fai[st]|dessine)\S*\s.{0,30}?(?:page|interface|ui|d[ée]mo|[ée]cran|screen)(?=\s|$)/i
/** Without a model: the words of the need pick the blocks. It reads words and understands nothing more, and says when it recognised none. */
export function composeByRules(asked: string, roles: ComposerRole[]) {
  const need = asked.replace(ORDER, '')
  const text = plain(need)
  const { found, roles: close } = recall(need, roles)
  const called = LABS.filter((id) => CALLS[id].test(text))
  const near = roles.filter((role) => close.includes(`${role.title}, ${role.company}`))
  const uses = ({ stack }: ComposerRole) => found.filter(({ skill }) => stack.includes(skill)).length
  // The role that answers the most names comes first, the latest one when they are equal.
  const using = roles
    .filter(uses)
    .reverse()
    .sort((a, b) => uses(b) - uses(a))
  const area = (Object.keys(AREAS) as Lobe[]).find((lobe) => AREAS[lobe]!.test(text))
  const material = materials.find((one) => MATERIALS[one].test(text))
  const sure = called.length + near.length + using.length > 0 || Boolean(area)
  const blocks = cleanBlocks(
    [
      { kind: 'look', ...(material && { material }), ...(NIGHT.test(text) && { hour: 23 }) },
      ...(sure ? called : LABS).slice(0, 2).map((id) => ({ kind: 'lab', id })),
      ...[...using, ...near].slice(0, 2).map(({ id }) => ({ kind: 'role', id })),
      { kind: 'tools', names: found.map(({ skill }) => skill) },
      { kind: 'strengths', lobe: area ?? 'value' },
      ...(CAREER.test(text) || !sure ? [{ kind: 'timeline' }] : []),
      { kind: 'contact' },
    ],
    roles,
  )
  return { blocks, sure }
}

const LAB_NOTES: Record<LabId, string> = {
  address: 'telecom: from a messy address to the internet offers of a home',
  payment: 'subscription: a monthly card payment, and what can go wrong',
  order: 'retail: who owns a product, from the web to the till',
  price: 'retail: move a price, see sales and profit',
  chain: 'blockchain: sign a transfer, watch a network check it',
}
/** What the model may use. In English for every language: it only sends back names. */
export const composerRules = (
  roles: ComposerRole[],
) => `You compose a small web page for one visitor of the website of Moncef AOUDIA, a tech lead. You choose blocks. You never write text for the page.
Answer with 3 to ${MOST} lines. Each line is one JSON object, most useful first. Nothing else: no sentence, no other key.

Blocks:
{"kind":"lab","id":"..."} a live simulation the visitor can play with. Ids:
${LABS.map((id) => `- ${id}: ${LAB_NOTES[id]}`).join('\n')}
{"kind":"role","id":"..."} one past or present role. Ids:
${roles.map(({ id, title, company, start, end, stack }) => `- ${id}: ${title}, ${company}, ${start} to ${end ?? 'now'}${stack.length ? `. ${stack.join(', ')}` : ''}`).join('\n')}
{"kind":"tools","names":["..."]} technologies, only from the lists above
{"kind":"strengths","lobe":"..."} strengths with their proof. Lobes: ${LOBES.join(', ')}
{"kind":"timeline"} the whole career on one line
{"kind":"contact"} a message ready to send, always last
{"kind":"look","material":"matte","hour":23} only when the visitor asks for a style. Material: glass, soft or matte. Hour: 23 is dark, 10 is light`
/** The choice of the rules goes with the need, as a draft: a small model copies any example it is given, so it gets a good one. */
export const composerAsk = (need: string, draft: Block[]) => `The visitor says: ${need.slice(0, 600)}

A draft made from a few words of it. Keep what fits, remove what does not, add what is missing:
${draft.map((block) => JSON.stringify(block.kind === 'look' ? { kind: 'look', ...block.look } : block)).join('\n')}`

/** Enough to make a page. Under it, the rules take over. */
const LEAST = 2
/** A model that writes this much without one object will not write any. */
const LOST_AFTER = 1500
interface Writer {
  promptStreaming: (text: string, options?: { signal?: AbortSignal }) => ReadableStream<string>
}
/** Reads the model as it writes, and shows each block as soon as it is whole. Nothing when it did not make a page. */
export async function composeWith(
  writer: Writer,
  {
    need,
    roles,
    signal,
    show,
  }: { need: string; roles: ComposerRole[]; signal: AbortSignal; show: (blocks: Block[]) => void },
) {
  const reader = writer.promptStreaming(composerAsk(need, composeByRules(need, roles).blocks), { signal }).getReader()
  const pageOf = (blocks: Block[]) => blocks.filter(({ kind }) => kind !== 'look').length
  let text = ''
  let blocks: Block[] = []
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    text += value
    const next = cleanBlocks(objectsIn(text), roles)
    if (next.length !== blocks.length) show(next)
    blocks = next
    if (pageOf(blocks) >= MOST || (!blocks.length && text.length > LOST_AFTER)) {
      await reader.cancel()
      break
    }
  }
  return pageOf(blocks) >= LEAST ? blocks : undefined
}
