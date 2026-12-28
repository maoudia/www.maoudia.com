import { expect, type Page } from '@playwright/test'
import { open, ready, test } from './support/fixture'
import { given, then, when } from './support/steps'

declare global {
  interface Window {
    LanguageModel: { availability: () => Promise<string>; create: () => Promise<object> }
    loaded?: boolean
    asked: string
  }
}

const wake = (page: Page) => page.getByRole('button', { name: 'Talk to Symbiose' }).click()
const ask = async (page: Page, question: string) => {
  await page.getByLabel('Ask me a question').fill(question)
  await page.keyboard.press('Enter')
}

test('the guide finds a page, can be hidden and comes back', async ({ page }) => {
  const symbiose = page.getByRole('button', { name: 'Talk to Symbiose' })
  const panel = page.locator('#guide-panel')
  await given('a visitor who talks to Symbiose', async () => {
    await open(page, '/')
    await wake(page)
  })
  await when('they ask about a subject of the site', () => ask(page, 'logback'))
  await then('they get a link to its page', () =>
    expect(panel.getByRole('link', { name: /Logback/ }).first()).toBeVisible(),
  )
  await when('they send it to sleep', () => panel.getByRole('button', { name: 'Go to sleep' }).click())
  await then('it stays away, even on the next visit', async () => {
    await expect(symbiose).toHaveCount(0)
    await page.reload()
    await ready(page)
    await expect(symbiose).toHaveCount(0)
  })
  await when('they call it', () => page.getByRole('button', { name: 'Call Symbiose' }).first().click())
  await then('it comes back', () => expect(symbiose).toBeVisible())
})

test('the guide answers with the model of the browser, from the pages of the site', async ({ page }) => {
  await given('a browser with a model that is not downloaded yet', async () => {
    await page.addInitScript(() => {
      window.LanguageModel = {
        availability: async () => (window.loaded ? 'available' : 'downloadable'),
        create: async () => {
          window.loaded = true
          return {
            destroy() {},
            promptStreaming: (text: string) => {
              window.asked = text
              return new ReadableStream({
                start(out) {
                  out.enqueue('Yes, <b>in production</b>.')
                  out.close()
                },
              })
            },
          }
        },
      }
    })
    await open(page, '/')
  })
  await when('the visitor turns on the model and asks a question', async () => {
    await wake(page)
    await page.getByRole('button', { name: 'Turn on the model' }).click()
    await ask(page, 'Has Moncef worked with Kafka?')
  })
  await then('the answer is text, never HTML, with the pages it comes from', async () => {
    await expect(page.getByText('Yes, <b>in production</b>.')).toBeVisible()
    await expect(page.locator('#guide-panel').getByRole('link').first()).toBeVisible()
    expect(await page.evaluate(() => window.asked)).toContain('Kafka')
  })
  await when('the model breaks', async () => {
    await page.evaluate(() => {
      window.LanguageModel.create = async () => {
        throw new DOMException('no', 'UnknownError')
      }
    })
    await page.reload()
    await ready(page)
    await wake(page)
    await ask(page, 'has moncef woked with spring modulith ?')
  })
  await then('the public facts answer', () =>
    expect(page.locator('#guide-panel').getByText(/one application with clear modules first/)).toBeVisible(),
  )
})
