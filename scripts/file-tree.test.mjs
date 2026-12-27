import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'vitest'
import { readTree } from '../app/utils/file-tree.ts'

const show = (nodes) =>
  nodes.map((one) => (one.children.length ? `${one.name}(${show(one.children)})` : one.name)).join(' ')
const block = (file, from) => {
  const text = readFileSync(new URL(`../content/en/blog/${file}.md`, import.meta.url), 'utf8')
  return text.slice(text.indexOf(from)).split('\n```')[0]
}

test('a drawn tree becomes folders and files', () => {
  assert.equal(show(readTree(block('reactor-expand-vs-expanddeep', 'root/\n├'))), 'root(a(a1.txt c(c1.txt)) b(b1.txt))')
  assert.equal(
    show(readTree(block('bulk-update-with-spring-data-mongodb-reactive', '.\n│'))),
    '.gitignore docker-compose.yml pom.xml README.adoc data(mongodb(address.ndjson) product(db.json)) src(main(java/com/maoudia/tutorial(Application.java AppProperties.java CollectionService.java NetworkConfig.java) resources(application.yml)) test/java/com/maoudia/tutorial(CollectionServiceTest.java))',
  )
  assert.equal(readTree('$ npm test\nok\nok'), undefined)
})
