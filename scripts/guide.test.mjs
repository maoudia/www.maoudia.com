import assert from 'node:assert/strict'
import { test } from 'node:test'
import { factsFor, passages, promptFor } from '../app/utils/local-model.ts'
import { knowledge } from '../shared/utils/knowledge.ts'

const page = (path, title, text, lang = 'fr') => ({ title, url: `https://www.maoudia.com${path}`, lang, description: '', text })
const pages = [page('/fr/a/', 'Parcours', 'Kafka et PostgreSQL chez ADEO, en production.\nUne autre ligne assez longue pour compter.'), page('/fr/b/', 'Livres', 'Une liste de livres sur le métier.'), page('/a/', 'Career', 'Kafka in production at ADEO.', 'en')]
test('the guide only reads pages that speak about the question, in the language of the visitor', () => {
  assert.deepEqual(passages('Moncef a-t-il travaillé avec Kafka ?', pages, 'fr', '/fr/').map((one) => one.path), ['/fr/a/'])
  assert.match(passages('kafka', pages, 'fr', '/fr/')[0].notes, /ADEO/)
  assert.deepEqual(passages('avec quoi ?', pages, 'fr', '/fr/x/'), [])
})
test('the first fact answers the questions people ask', () => {
  const answers = [
    ['has moncef woked with spring modulith ?', /Spring Modulith/], ['Est-ce que Moncef est freelance ?', /MAIDAF/], ['How can I contact Moncef?', /@gmail\.com/], ['Quel est son TJM ?', /Tarif|tarifs/i], ['Is Moncef available in March?', /availability/],
    ['Connaît-il AWS ?', /AWS/], ['What did Moncef do at Nordnet?', /Zenika/], ['Parlez-moi de la blockchain', /Massa/], ['qui est moncef ?', /tech lead à Lille/], ['What about post-quantum encryption?', /ML-KEM/], ['Kafka ?', /Kafka/], ['Quels tests de charge ?', /OctoPerf/], ['Quel diplôme ?', /master/], ['Do you speak English?', /English/],
  ]
  for (const [question, answer] of answers) { const [fact] = factsFor(question); assert.match(`${fact?.en} ${fact?.fr}`, answer, question) }
  assert.deepEqual(factsFor('recette de la tarte aux pommes'), [])
  assert.ok(promptFor('x'.repeat(5000), factsFor('mcp'), [], 'en').length < 3000)
})
test('no fact gives a phone number', () => { for (const fact of knowledge) assert.doesNotMatch(JSON.stringify(fact), /\+33|\b0[67][ .]?\d{2}/) })
