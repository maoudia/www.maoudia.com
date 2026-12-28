import assert from 'node:assert/strict'
import { test } from 'vitest'
import { answerAt, CUT, firstOffer, homes, networksAt, offersOf } from '../app/simulations/address.ts'
import { matchTokens } from '../app/simulations/code-match.ts'
import { labs } from '../app/simulations/labs.ts'
import { firmOf, litNeurons, neuronLogo, panelOf, yearsOf } from '../app/simulations/mind-focus.ts'
import { createNetwork, spread } from '../app/simulations/network.ts'
import { bestPrice, judgePrice, priceFormat, pricesToTry, sell } from '../app/simulations/price.ts'
import { createDeliveries } from '../app/simulations/safeguards.ts'
import {
  countLanguages,
  countSubjects,
  countThemes,
  countYears,
  shortCount,
  themeTone,
} from '../app/simulations/star-counts.ts'
import { isRoadKey, steeringOf, stickPull } from '../app/simulations/steering.ts'
import { factsAfter, toneIcon } from '../app/simulations/story.ts'
import { nextBlockPrint, signTransfer, transferPrint } from '../app/simulations/transfer.ts'
import { starSubjects, starThemes } from '../shared/domain/star-themes.ts'
import { buildMind, recall } from '../shared/domain/mind.ts'

const everyCase = ['payment', 'order'].flatMap((id) =>
  ['en', 'fr'].flatMap((lang) => labs[lang][id].cases.map((one) => ({ id, lang, story: labs[lang][id], ...one }))),
)
const casesOf = (id) => everyCase.filter((one) => one.id === id)
const atTheEnd = ({ story, steps }) => factsAfter(story, steps, steps.length - 1)

test('the profit is what each sale leaves, and a price under its cost loses money', () => {
  for (const price of pricesToTry)
    for (const cost of [45, 62, 85])
      for (const rival of [false, true]) {
        const { volume, profit } = sell(price, cost, rival)
        assert.equal(profit, (price - cost) * volume)
      }
  assert.ok(sell(50, 62).profit < 0)
})
test('a higher price never sells more, and a cheaper rival never helps', () => {
  for (const price of pricesToTry.slice(1)) {
    assert.ok(sell(price, 62).volume <= sell(price - 1, 62).volume)
    assert.ok(sell(price, 62, true).volume <= sell(price, 62).volume)
  }
})
test('no price brings more than the best one, and the advice follows it', () => {
  for (const rival of [false, true]) {
    const best = bestPrice(62, rival)
    for (const price of pricesToTry) assert.ok(sell(price, 62, rival).profit <= sell(best, 62, rival).profit)
    assert.equal(judgePrice(best + 1, 62, best), 'best')
    assert.equal(judgePrice(best - 2, 62, best), 'low')
    assert.equal(judgePrice(best + 2, 62, best), 'high')
    assert.equal(judgePrice(61, 62, best), 'red')
  }
})
test('each language writes a gain with its sign', () => {
  assert.equal(priceFormat('en').euro(1200, true), '+€1,200')
  assert.match(priceFormat('fr').euro(1200), /^1.200.€$/)
  assert.equal(priceFormat('en').count(4.5), '4.5')
})

test('a payment is taken once, whatever goes wrong', () => {
  for (const { story, steps, name } of casesOf('payment')) {
    const isTaken = (step) => step[5]?.[1]?.[0].startsWith('-')
    assert.equal(steps.filter(isTaken).length, 1, name)
    const [payment, account] = factsAfter(story, steps, steps.length - 1)
    assert.equal(payment.tone, 'ok', name)
    assert.match(account.value, /^-/, name)
  }
})
test('an order is never lost: the money, the stock and the owner always end somewhere sure', () => {
  for (const one of casesOf('order')) {
    const [money, stock, , owner] = atTheEnd(one)
    assert.equal(money.tone, 'ok', one.name)
    assert.equal(owner.tone, 'ok', one.name)
    assert.ok(stock.tone && stock.tone !== 'wait', one.name)
  }
})
test('a story only speaks of actors and facts that exist, and is the same in both languages', () => {
  for (const { story, steps } of everyCase)
    for (const [from, to, , , , facts = {}] of steps) {
      assert.ok(story.actors[from] && story.actors[to])
      for (const i of Object.keys(facts)) assert.ok(story.facts[i])
    }
  const shape = ({ steps }) =>
    steps.map(([from, to, , , tone, facts = {}]) => [from, to, tone, Object.entries(facts).map(([i, [, t]]) => [i, t])])
  for (const id of ['payment', 'order']) assert.deepEqual(labs.en[id].cases.map(shape), labs.fr[id].cases.map(shape))
})
test('a fact keeps its start until a message changes it', () => {
  const story = { facts: [{ name: 'Money', start: 'None' }] }
  const steps = [
    [0, 1, 'a', 'b'],
    [1, 0, 'c', 'd', 'ok', { 0: ['Paid', 'ok'] }],
    [1, 0, 'e', 'f'],
  ]
  assert.deepEqual(factsAfter(story, steps, 0), [{ name: 'Money', value: 'None', tone: undefined }])
  assert.deepEqual(factsAfter(story, steps, 2), [{ name: 'Money', value: 'Paid', tone: 'ok' }])
  assert.notEqual(toneIcon('ok'), toneIcon('bad'))
  assert.equal(toneIcon(), toneIcon('wait'))
})

test('a signature is good for one amount only, and a new key signs each transfer', async () => {
  const transfer = await signTransfer(25)
  assert.equal(await transfer.isValidFor(25), true)
  assert.equal(await transfer.isValidFor(2500), false)
  assert.equal(await transfer.isValidFor(25.1), false)
  assert.notEqual((await signTransfer(25)).signature, transfer.signature)
})
test('one changed digit changes the fingerprint and every block after it', async () => {
  const [real, false_] = [await transferPrint(25), await transferPrint(26)]
  assert.match(real, /^[0-9a-f]{64}$/)
  assert.notEqual(real, false_)
  assert.match(await nextBlockPrint('e07a53c6', real), /^[0-9a-f]{8}$/)
  assert.notEqual(await nextBlockPrint('e07a53c6', real), await nextBlockPrint('e07a53c7', real))
})
test('a message reaches each machine once', () => {
  const network = createNetwork()
  const reached = spread(network, 0).flat()
  assert.equal(reached.length, network.length)
  assert.equal(new Set(reached).size, network.length)
  network.forEach(({ near }, i) => near.forEach((j) => assert.ok(j !== i && network[j].near.includes(i))))
})

test('a slow network never blocks the offers of the others', () => {
  for (const home of homes.keys()) {
    assert.ok(firstOffer(home, true, false) < CUT)
    assert.equal(firstOffer(home, true, true), CUT)
    assert.ok(firstOffer(home, false, false) <= firstOffer(home, false, true))
  }
  assert.equal(answerAt('radio', true), CUT)
})
test('an offer shows when its network has answered, the fastest first', () => {
  assert.deepEqual(offersOf(networksAt(2, false, 0.1), false), [])
  assert.deepEqual(offersOf(networksAt(2, false, 1), true), [])
  const speeds = offersOf(networksAt(2, false, CUT), true).map(({ speed }) => speed)
  assert.deepEqual(speeds, [2000, 200, 100, 50])
  const states = Object.fromEntries(networksAt(1, true, CUT).map(({ id, state }) => [id, state]))
  assert.deepEqual(states, { box: 'no', fibre: 'no', radio: 'lost', satellite: 'yes' })
})

test('without safeguards every fault ships, with them few do, and nothing disappears', () => {
  const run = (gates) => {
    // A fixed list of numbers instead of chance, so that the test always tells the same story.
    let seed = 7
    const dice = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const { line, step, recount } = createDeliveries(gates, dice)
    for (let i = 0; i < 9000; i++) step(1 / 30)
    const share = line.broken / (line.broken + line.sound)
    recount()
    assert.equal(line.sound + line.broken, 0)
    assert.ok(line.changes.every(({ x }) => x >= 0 && x < 0.9))
    return share
  }
  const [none, all] = [run([false, false, false]), run([true, true, true])]
  assert.ok(none > 0.35 && none < 0.55)
  assert.ok(all < 0.05)
})

test('opposite keys cancel each other, and a finger never pushes more than a key', () => {
  assert.deepEqual(steeringOf(['ArrowUp', 'KeyD']), { x: 1, y: 1 })
  assert.deepEqual(steeringOf(['ArrowLeft', 'ArrowRight']), { x: 0, y: 0 })
  assert.ok(isRoadKey('KeyW') && !isRoadKey('Space'))
  assert.deepEqual([-500, 0, 27.5, 500].map(stickPull), [-1, 0, 0.5, 1])
})

test('tokens keep their order from one version of the code to the next', () => {
  assert.deepEqual(matchTokens(['a', 'b', 'c'], ['a', 'x', 'c']), [0, -1, 2])
  assert.deepEqual(matchTokens([], ['a']), [-1])
  const places = matchTokens([...'return a + b'], [...'return b + a + b']).filter((place) => place >= 0)
  assert.deepEqual(
    places,
    places.toSorted((a, b) => a - b),
  )
  assert.equal(places.length, 'return a + b'.length)
})

const role = (title, start, end, stack) => ({
  title,
  company: `${title} Inc, Lille`,
  start,
  end,
  stack,
  summary: `Work on ${title}`,
  url: '/',
  lang: 'en',
  brings: [{ name: 'Care', lobe: 'people', proof: `Proof of ${title}` }],
})
const roles = [role('Alpha', '2019-01', '2019-10', ['Java']), role('Beta', '2020-01', undefined, ['Java', 'Kafka'])]
const mind = buildMind(roles)
const place = (name) => mind.neurons.findIndex((one) => one.name === name)
const words = {
  lobes: { people: 'People', code: 'Code' },
  about: { people: 'About people' },
  since: () => 'since 2019',
}
const namesOf = (lit) => [...lit].map((i) => mind.neurons[i].name).sort()

test('the brain lights what is linked to the neuron in view, or the answer to a need', () => {
  assert.deepEqual(namesOf(litNeurons(mind, roles, place('Alpha'))), ['Alpha', 'Care', 'Java'])
  assert.deepEqual(namesOf(litNeurons(mind, roles, place('Kafka'))), ['Beta', 'Kafka'])
  assert.deepEqual(namesOf(litNeurons(mind, roles, 'people')), ['Alpha', 'Beta', 'Care'])
  assert.deepEqual(namesOf(litNeurons(mind, roles, undefined, recall('Kafka', roles))), ['Beta', 'Kafka'])
  assert.equal(litNeurons(mind, roles).size, 0)
})
test('the panel gives the proof of the role in view, never the one of another role', () => {
  assert.equal(panelOf(mind, roles, place('Alpha'), words).proofs[0].proof, 'Proof of Alpha')
  assert.equal(panelOf(mind, roles, 'people', words).proofs[0].proof, 'Proof of Beta')
  assert.equal(panelOf(mind, roles, place('Care'), words).proofs.length, 2)
  assert.equal(panelOf(mind, roles, place('Java'), words).under, 'Code · since 2019')
  assert.deepEqual(roles.map(yearsOf), ['2019', '2020 →'])
  assert.equal(yearsOf({ start: '2019-01', end: '2022-02' }), '2019–2022')
  assert.equal(firmOf(roles[0]), 'Alpha Inc')
})

test('every star is counted once, by theme, by language and by year', () => {
  const [first, second] = [starSubjects[0], starSubjects.at(-1)]
  const list = Array.from({ length: 12 }, (_, i) => [
    `me/p${i}`,
    '',
    i < 9 ? 0 : 1,
    i,
    i < 6 ? 202401 : 202512,
    i % 2,
    0,
    '',
  ])
  const stars = { subjects: [first.id, second.id], languages: ['Java', 'Rust'], list }
  const themes = countThemes(stars)
  assert.equal(
    themes.reduce((sum, one) => sum + one.sum, 0),
    12,
  )
  assert.equal(themes.find(({ id }) => id === second.theme).known[0].name, 'p11')
  assert.deepEqual(countYears(stars), [
    { year: 2024, sum: 6, high: 1 },
    { year: 2025, sum: 6, high: 1 },
  ])
  assert.deepEqual(countLanguages(stars), [{ name: 'Java', i: 0, sum: 9 }])
  assert.equal(countSubjects(stars, [0, 2, 3]).get(first.id), 2)
})

test('each theme has a colour of its own, light above and dark below', () => {
  const tones = Object.keys(starThemes).map(themeTone)
  assert.equal(new Set(tones.map((tone) => tone['--top'])).size, tones.length)
  assert.deepEqual(tones[0], {
    '--top': 'oklch(0.77 0.14 calc(0 + var(--hue, 0)))',
    '--low': 'oklch(0.52 0.19 calc(0 + var(--hue, 0)))',
  })
  assert.equal(shortCount(12_300, 'en'), '12K')
})

test('only a technology has a logo', () => {
  assert.match(neuronLogo({ kind: 'skill', name: 'Java' }), /java/)
  assert.equal(neuronLogo({ kind: 'strength', name: 'Java' }), undefined)
})

test('the languages come with the biggest first, without the rare ones', () => {
  const star = (language, i) => [`me/p${i}`, '', language, i, 202401, 0, 0, '']
  const list = [...Array(8).fill(0), ...Array(9).fill(1), ...Array(3).fill(2)].map(star)
  const names = countLanguages({ list, languages: ['Java', 'Rust', 'Go'] }).map(({ name, sum }) => [name, sum])
  assert.deepEqual(names, [
    ['Rust', 9],
    ['Java', 8],
  ])
})
