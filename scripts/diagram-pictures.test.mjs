import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { pictureOf, withLogos } from '../shared/content/logos.ts'

const root = new URL('../', import.meta.url)
const sources = ['en', 'fr'].flatMap((lang) =>
  readdirSync(new URL(`content/${lang}`, root), { recursive: true })
    .filter((file) => file.endsWith('.md'))
    .flatMap((file) => {
      const text = readFileSync(new URL(`content/${lang}/${file}`, root), 'utf8')
      return [...text.matchAll(/```mermaid\n([\s\S]*?)```/g)].map(([, code]) => ({ file, code }))
    }),
)
/** The blocks of a flowchart between square brackets, and the people of a sequence. */
const namesIn = (code) => [
  ...[...code.matchAll(/(?<![\w"])\w+(?:\[\(|\(\[|\[)([^[\](){}"]+)[\])]/g)].map(([, name]) => name),
  ...[...code.matchAll(/participant \w+ as (.+)/g)].map(([, name]) => name),
]

test('each block of the diagrams of the site has its picture', () => {
  expect(sources.length).toBeGreaterThan(20)
  for (const { file, code } of sources)
    for (const name of namesIn(code)) {
      const picture = pictureOf(name)
      expect(picture, `${file}: ${name}`).toBeDefined()
      expect(existsSync(new URL(`public${picture}`, root)), picture).toBe(true)
    }
})

test('the logo of a product comes before the idea, and other drawings are left alone', () => {
  expect(pictureOf('Spring Boot')).toBe('/images/logos/spring-boot.svg')
  expect(pictureOf('Zorglub')).toBeUndefined()
  expect(withLogos('sequenceDiagram\n  A->>B: hi')).not.toContain('img:')
  const drawn = withLogos('flowchart LR\n  a([Need]) --> b[(Redis)] --> c[Zorglub]')
  expect(drawn).toContain('a@{ img: "/images/concepts/need.svg", label: "Need"')
  expect(drawn).toContain('b@{ img: "/images/logos/redis.svg"')
  expect(drawn).not.toContain('c@{')
})
