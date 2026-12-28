// The books Moncef AOUDIA recommends. To add one, add one line and run `node scripts/covers.mjs | sh`: the 3D library, the pages and the agents follow.
export const shelves = {
  architecture: { en: 'Architecture', fr: 'Architecture', color: '#c2410c' },
  craft: { en: 'Craft', fr: 'Métier', color: '#475569' },
  java: { en: 'Java and Spring', fr: 'Java et Spring', color: '#15803d' },
  kotlin: { en: 'Kotlin', fr: 'Kotlin', color: '#6d28d9' },
  data: { en: 'Data and streaming', fr: 'Données et flux', color: '#0e7490' },
  apis: { en: 'APIs', fr: 'API', color: '#1d4ed8' },
  rust: { en: 'Rust', fr: 'Rust', color: '#9f1239' },
}
export type Shelf = keyof typeof shelves
export interface Book {
  title: string
  author: string
  shelf: Shelf
  goodreads?: number
  note?: { en: string; fr: string }
}

const book = (shelf: Shelf, title: string, author: string, goodreads?: number): Book => ({
  shelf,
  title,
  author,
  goodreads,
})

export const books: Book[] = [
  book('architecture', 'Building Microservices', 'Sam Newman', 22512931),
  book('architecture', 'Clean Architecture', 'Robert C. Martin', 18043011),
  book('architecture', 'Designing Hexagonal Architecture with Java', 'Davi Vieira', 60119004),
  book('architecture', 'Domain-Driven Design', 'Eric Evans', 179133),
  book('architecture', 'Enterprise Integration Patterns', 'Gregor Hohpe, Bobby Woolf', 85012),
  book('architecture', 'Patterns of Enterprise Application Architecture', 'Martin Fowler', 70156),
  book('craft', 'Clean Code', 'Robert C. Martin', 3735293),
  book('craft', 'The Clean Coder', 'Robert C. Martin', 10284614),
  book('craft', 'Refactoring', 'Martin Fowler', 44936),
  book('craft', 'Design Patterns', 'Gamma, Helm, Johnson, Vlissides', 85009),
  book('java', 'Effective Java', 'Joshua Bloch', 34927404),
  book('java', 'Java Concurrency in Practice', 'Brian Goetz', 127932),
  book('java', 'Spring in Action', 'Craig Walls', 428588),
  book('java', 'Spring Boot in Action', 'Craig Walls', 26186049),
  book('java', 'Spring Boot: Up and Running', 'Mark Heckler', 55182022),
  book('java', 'Reactive Spring', 'Josh Long', 49450069),
  book('java', 'Cloud Native Java', 'Josh Long, Kenny Bastani', 26131082),
  book('kotlin', 'Kotlin in Action', 'Dmitry Jemerov, Svetlana Isakova', 29242249),
  book('kotlin', 'Effective Kotlin', 'Marcin Moskała', 52678845),
  book('kotlin', 'Kotlin for Android Developers', 'Antonio Leiva', 29966226),
  book('data', 'Designing Data-Intensive Applications', 'Martin Kleppmann', 23463279),
  book('data', 'Kafka: The Definitive Guide', 'Narkhede, Shapira, Palino', 59587771),
  book('data', 'Kafka Streams in Action', 'Bill Bejeck', 211672152),
  book('apis', 'RESTful Web Services', 'Leonard Richardson, Sam Ruby', 853961),
  book('apis', 'gRPC: Up and Running', 'Kasun Indrasiri, Danesh Kuruppu', 49912867),
  book('apis', 'Learning GraphQL', 'Eve Porcello, Alex Banks', 37588199),
  book('apis', 'The Road to GraphQL', 'Robin Wieruch', 42641103),
  book('rust', 'Rust for Rustaceans', 'Jon Gjengset', 58244064),
]

/** The real cover. `node scripts/covers.mjs | sh` finds the missing ones. */
export const coverOf = (one: Book) =>
  `/images/books/${one.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')}.jpg`
export const bookUrl = (one: Book) =>
  one.goodreads ? `https://www.goodreads.com/book/show/${one.goodreads}` : undefined
const byShelf = () =>
  (Object.keys(shelves) as Shelf[])
    .map((key) => ({ key, ...shelves[key], books: books.filter((one) => one.shelf === key) }))
    .filter((one) => one.books.length)
export const library = byShelf
export const booksMarkdown = (lang: 'en' | 'fr') =>
  byShelf()
    .map(
      (shelf) =>
        `### ${shelf[lang]}\n\n${shelf.books.map((one) => `- ${bookUrl(one) ? `[${one.title}](${bookUrl(one)})` : one.title}, ${one.author}${one.note ? `: ${one.note[lang]}` : ''}`).join('\n')}`,
    )
    .join('\n\n')
