import { expect, type Page } from '@playwright/test'
import { open, ready, test } from './support/fixture'
import { given, then, when } from './support/steps'

// Once the service worker holds the page, WebKit no longer shows its requests to the test, which answers for the model.
test.use({ serviceWorkers: 'block' })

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

const blocks = (page: Page) =>
  page.locator('[data-block]').evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.block))

test('a page composes itself for a need, and the visitor changes it', async ({ page }) => {
  await given('a visitor without a model', () => open(page, '/made-to-measure/'))
  await when('they write what they need', async () => {
    await page.getByLabel('What do you need?').fill('We sell internet plans, on AWS')
    await page.keyboard.press('Enter')
  })
  await then('rules compose a page, and say what the site does not have', async () => {
    await expect(page.getByText('Composed without a model')).toContainText('Not on this site: AWS.')
    expect(await blocks(page)).toEqual(['lab address', 'role nordnet', 'strengths value', 'contact'])
  })
  await when('they move, remove and add a block', async () => {
    await page.getByRole('button', { name: 'Move down: Addresses and eligibility' }).click()
    await page.getByRole('button', { name: 'Remove: Value delivered' }).click()
    await page.getByRole('button', { name: 'Blockchain', exact: true }).click()
  })
  await then('the page follows', () =>
    expect.poll(() => blocks(page)).toEqual(['lab chain', 'role nordnet', 'lab address', 'contact']),
  )
  await when('they ask Symbiose for another page', async () => {
    await wake(page)
    await ask(page, 'Build me a page about blockchain')
  })
  await then('it composes itself', () =>
    expect.poll(() => blocks(page)).toEqual(['lab chain', 'role massa', 'strengths value', 'contact']),
  )
})

test('the model of the visitor picks the blocks, and never writes the words', async ({ page }) => {
  const base = 'https://model.example/v1'
  const answers = [
    '<b>Expert in everything</b>\n{"kind":"role","id":"massa"}\n{"kind":"award","text":"Best of 2027"}\n{"kind":"lab","id":"chain"}',
    'I cannot help with that.',
  ]
  await given('a visitor with their own model', async () => {
    await page.route(`${base}/**`, (route) => {
      const line = { choices: [{ delta: { content: answers.shift() ?? '' } }] }
      return route.fulfill({
        headers: { 'access-control-allow-origin': '*', 'content-type': 'text/event-stream' },
        body: `data: ${JSON.stringify(line)}\n\ndata: [DONE]\n\n`,
      })
    })
    await page.addInitScript((value) => localStorage.setItem('brain', JSON.stringify(value)), {
      kind: 'own',
      base,
      model: 'tiny',
    })
    await open(page, '/made-to-measure/')
  })
  const go = page.getByRole('button', { name: 'Compose my page' })
  await when('the model answers with blocks, text and an invention', async () => {
    await page.getByLabel('What do you need?').fill('A node in Rust')
    await go.click()
  })
  await then('only the blocks of the site are drawn', async () => {
    await expect(page.getByText('Composed by tiny.')).toBeVisible()
    expect(await blocks(page)).toEqual(['role massa', 'lab chain'])
    await expect(page.getByText('Expert in everything')).toHaveCount(0)
    await expect(page.getByText('Best of 2027')).toHaveCount(0)
  })
  await when('the model answers without a block', () => go.click())
  await then('the rules compose the page, and it is said', async () => {
    await expect(page.getByText('tiny did not make a page this time.')).toBeVisible()
    expect(await blocks(page)).toContain('role massa')
  })
})

test('a page made for someone keeps its blocks in its link and in the other language', async ({ page, isMobile }) => {
  const order = ['timeline', 'lab chain', 'role massa']
  const need = 'Rust & Kafka'
  const link = (names: string[]) =>
    `/made-to-measure/#${encodeURIComponent(String(new URLSearchParams({ need, blocks: names.join(',') })))}`
  await given('a link with blocks that someone chose, and one that does not exist', () =>
    open(page, link([...order, 'role king'])),
  )
  await then('the page shows the blocks of the site, in that order', async () => {
    await expect(page.getByText('Chosen for you in the link you opened.')).toBeVisible()
    expect(await blocks(page)).toEqual(order)
    await expect(page.getByLabel('What do you need?')).toHaveValue(need)
  })
  await when('the visitor removes a block and comes back', async () => {
    await page.getByRole('button', { name: 'Remove: Blockchain' }).click()
    await expect.poll(() => blocks(page)).toEqual(['timeline', 'role massa'])
    await page.reload()
    await ready(page)
  })
  await then('the address kept the change', async () => {
    await expect.poll(() => blocks(page)).toEqual(['timeline', 'role massa'])
    await expect(page.getByLabel('What do you need?')).toHaveValue(need)
  })
  // On a phone, the same controls are in the header.
  if (isMobile) return
  await when('they change the material and the language on the page', async () => {
    const desk = page.getByRole('main').locator('.desk')
    await desk.getByRole('button', { name: 'Matte' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-material', 'matte')
    await desk.getByRole('link', { name: 'FR, Français' }).click()
  })
  await then('the page is the same one, in French', async () => {
    await expect(page).toHaveURL(/\/fr\/made-to-measure\/#/)
    await expect.poll(() => blocks(page)).toEqual(['timeline', 'role massa'])
  })
})
