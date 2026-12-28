// Finds the real cover of each new book of shared/content/books.ts on Open Library, and prints the downloads. Look at the images before you add them.
// node scripts/covers.mjs | sh
import { existsSync } from 'node:fs'
import { books, coverOf } from '../shared/content/books.ts'

for (const book of books) {
  const file = `public${coverOf(book)}`
  if (existsSync(file)) continue
  const answer = await fetch(
    `https://openlibrary.org/search.json?${new URLSearchParams({ title: book.title, author: book.author.split(',')[0].split(' ').at(-1), fields: 'title,cover_i,edition_count', limit: '10' })}`,
  )
  const { docs = [] } = answer.ok ? await answer.json() : {}
  const cover = Number(
    docs.filter((one) => one.cover_i > 0).sort((a, b) => b.edition_count - a.edition_count)[0]?.cover_i,
  )
  console.log(
    cover
      ? `curl -sfL -o ${file} https://covers.openlibrary.org/b/id/${cover}-L.jpg`
      : `echo "No cover for ${file}" >&2`,
  )
}
