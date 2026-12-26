import assert from 'node:assert/strict'
import { test } from 'node:test'
import { passages } from '../app/utils/local-model.ts'

const page = (path, title, text, lang = 'fr') => ({ title, url: `https://www.maoudia.com${path}`, lang, description: '', text })
const pages = [page('/fr/a/', 'Parcours', 'Kafka et PostgreSQL chez ADEO, en production.\nUne autre ligne assez longue pour compter.'), page('/fr/b/', 'Livres', 'Une liste de livres sur le métier.'), page('/a/', 'Career', 'Kafka in production at ADEO.', 'en')]
test('the guide only reads pages that speak about the question, in the language of the visitor', () => {
  assert.deepEqual(passages('Moncef a-t-il travaillé avec Kafka ?', pages, 'fr', '/fr/').map((one) => one.path), ['/fr/a/'])
  assert.match(passages('kafka', pages, 'fr', '/fr/')[0].notes, /ADEO/)
  assert.deepEqual(passages('avec quoi ?', pages, 'fr', '/fr/x/'), [])
})
