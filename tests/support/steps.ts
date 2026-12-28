import { test } from '@playwright/test'

/** The steps of a story, as the specification tells it. The report shows them by name. */
const step =
  (word: string) =>
  <Result>(what: string, body: () => Promise<Result>) =>
    test.step(`${word} ${what}`, body)

export const given = step('Given')
export const when = step('When')
export const then = step('Then')
