import { springStep } from '../app/scenes/face.ts'
import assert from 'node:assert/strict'
import { test } from 'vitest'
import { factsFor, passages, promptFor, answerOf, questionOf, smallTalk } from '../app/assistant/local-model.ts'
import { knowledge } from '../shared/content/knowledge.ts'

const page = (path, title, text, lang = 'fr') => ({
  title,
  url: `https://www.maoudia.com${path}`,
  lang,
  description: '',
  text,
})
const pages = [
  page(
    '/fr/a/',
    'Parcours',
    'Kafka et PostgreSQL chez Exemple, en production.\nUne autre ligne assez longue pour compter.',
  ),
  page('/fr/b/', 'Livres', 'Une liste de livres sur le métier.'),
  page('/a/', 'Career', 'Kafka in production at Example.', 'en'),
]
test('the guide only reads pages that speak about the question, in the language of the visitor', () => {
  assert.deepEqual(
    passages('Moncef a-t-il travaillé avec Kafka ?', pages, 'fr', '/fr/').map((one) => one.path),
    ['/fr/a/'],
  )
  assert.match(passages('kafka', pages, 'fr', '/fr/')[0].notes, /Exemple/)
  assert.deepEqual(passages('avec quoi ?', pages, 'fr', '/fr/x/'), [])
})
test('the first fact answers the questions people ask', () => {
  const answers = [
    ['has moncef woked with spring modulith ?', /Spring Modulith/],
    ['Est-ce que Moncef est freelance ?', /MAIDAF/],
    ['How can I contact Moncef?', /@gmail\.com/],
    ['Quel est son TJM ?', /Tarif|tarifs/i],
    ['Is Moncef available in March?', /availability/],
    ['Connaît-il AWS ?', /AWS/],
    ['What did Moncef do at Nordnet?', /Zenika/],
    ['Parlez-moi de la blockchain', /Massa/],
    ['qui est moncef ?', /tech lead à Lille/],
    ['What about post-quantum encryption?', /ML-KEM/],
    ['Kafka ?', /Kafka/],
    ['Quels tests de charge ?', /OctoPerf/],
    ['Quel diplôme ?', /master/],
    ['Do you speak English?', /English/],
  ]
  for (const [question, answer] of answers) {
    const [fact] = factsFor(question)
    assert.match(`${fact?.en} ${fact?.fr}`, answer, question)
  }
  assert.deepEqual(factsFor('recette de la tarte aux pommes'), [])
  assert.ok(promptFor('x'.repeat(5000), factsFor('mcp'), [], 'en').length < 3000)
})
test('no fact gives a phone number', () => {
  for (const fact of knowledge) assert.doesNotMatch(JSON.stringify(fact), /\+33|\b0[67][ .]?\d{2}/)
})
test('a greeting is not a search, and a real question is not a greeting', () => {
  for (const [question, kind] of [
    ['Hello', 'hello'],
    ['Bonjour Symbiose !', 'hello'],
    ['merci beaucoup', 'thanks'],
    ['tu utilise quel model ?', 'self'],
    ['Which model are you using?', 'self'],
    ['Qui es-tu ?', 'self'],
    ['Hello, does Moncef know Kafka?', undefined],
    ['What model did Moncef build?', undefined],
    ['Quel outil utilisez-vous ?', undefined],
  ])
    assert.equal(smallTalk(question), kind, question)
})
test('a dish is not a platform, and the career has an order', () => {
  assert.deepEqual(
    passages(
      'Quel est son plat préféré ?',
      [page('/fr/a/', 'Parcours', 'Des plateformes dans le cloud, pour le métier.')],
      'fr',
      '/fr/a/',
    ),
    [],
  )
  assert.match(factsFor('et avant ADEO ?')[0].fr, /Massa Labs.*Nordnet/)
  assert.equal(questionOf(promptFor('Et Kafka ?', factsFor('kafka'), [], 'fr', true)), 'Et Kafka ?')
})
test('an answer is said once, without the thoughts', () => {
  assert.equal(
    answerOf('<think>Hm.</think>**Yes**, with Java and .NET. It runs.Yes. It runs.'),
    'Yes, with Java and .NET. It runs.',
  )
  assert.equal(answerOf('Voyez retroboard.maoudia.com. Oui.'), 'Voyez retroboard.maoudia.com. Oui.')
})

test('a spring of the face stays calm at any speed of drawing', () => {
  for (const [stiff, damp] of [
    [34, 0.95],
    [26, 1],
    [24, 1],
    [22, 0.7],
    [5, 1],
  ])
    for (const dt of [0.008, 0.016, 0.045]) {
      let x = 0
      let v = 0
      for (let i = 0; i < 2000; i++) {
        ;[x, v] = springStep(x, v, 0.5 + 0.5 * Math.sin(i / 9), stiff, dt, damp)
        assert.ok(Math.abs(x) < 2, `${stiff} ${dt}`)
      }
      for (let i = 0; i < 2000; i++) [x, v] = springStep(x, v, 1, stiff, dt, damp)
      assert.ok(Math.abs(x - 1) < 0.001, `${stiff} ${dt}`)
    }
})
