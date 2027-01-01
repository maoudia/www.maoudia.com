import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { look } from './support/look'
import { given, then, when } from './support/steps'

interface AgentTool {
  name: string
  execute: (input: object) => Promise<{ content: { text: string }[] }>
}
declare global {
  interface Window {
    tools: AgentTool[]
  }
}

test('agents get Markdown, tools and old addresses', async ({ page, request }) => {
  await then('a page asked in Markdown is Markdown, and an old address leads somewhere', async () => {
    const markdown = await request.get('/fr/about/', { headers: { accept: 'text/markdown' } })
    expect(markdown.headers()['content-type']).toContain('text/markdown')
    expect((await request.get('/author/x/', { maxRedirects: 0 })).status()).toBe(301)
  })
  await given('a browser that lends the tools of a page to its agent', async () => {
    await page.addInitScript(() => {
      window.tools = []
      Object.defineProperty(document, 'modelContext', {
        value: { registerTool: (tool: AgentTool) => window.tools.push(tool) },
      })
    })
    await open(page, '/')
    await page.waitForFunction(() => window.tools.length === 11)
  })
  await then('the agent explores the mind in front of the person', async () => {
    const mind = await page.evaluate(() =>
      window.tools.find((tool) => tool.name === 'explore_mind')!.execute({ need: 'Kafka and AWS' }),
    )
    expect(mind.content[0]!.text).toContain('Kafka')
    await expect(page).toHaveURL(/\/mind\/$/)
    await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
  })
  await then('the agent composes a page with the blocks it picks, and an unknown one is left out', async () => {
    const page_ = JSON.stringify({
      need: 'A payment platform on Kafka and AWS',
      blocks: [
        { kind: 'lab', id: 'payment' },
        { kind: 'video', id: 'x' },
        { kind: 'role', id: 'tech-lead' },
      ],
    })
    const made = await page.evaluate(
      (input) => window.tools.find((tool) => tool.name === 'compose_page')!.execute({ page: input }),
      page_,
    )
    expect(made.content[0]!.text).toContain('"missing":["AWS"]')
    await expect(page).toHaveURL(/\/made-to-measure\/#/)
    await expect(page.locator('[data-block]')).toHaveCount(2)
    await expect(page.getByText('Composed by your agent.')).toBeVisible()
  })
  await then('the agent changes the look of the site', async () => {
    const answer = await page.evaluate(() =>
      window.tools.find((tool) => tool.name === 'set_look')!.execute({ look: '{"material":"matte","hour":22}' }),
    )
    expect(answer.content[0]!.text).toContain('"material":"matte"')
    expect(await look(page)).toEqual({ material: 'matte', dark: true })
  })
})

test('a recruiting agent works in front of the visitor', async ({ page }) => {
  await given('the home page', () => open(page, '/'))
  await when('the visitor starts the visit', () =>
    page.getByRole('button', { name: 'Watch a recruiting agent at work' }).click(),
  )
  const visit = page.getByRole('region', { name: 'A recruiting agent visits this site' })
  await then('the agent compares the job, gaps included, and composes a page', async () => {
    await expect(visit).toContainText('Missing: AWS')
    await expect(visit).toContainText('compose_page')
    await expect(page.locator("[data-block^='role']").first()).toBeVisible()
  })
  await then('it stops before it contacts anyone', async () => {
    await expect(visit.getByText('Open the contact page?')).toBeVisible({ timeout: 20_000 })
    await expect(page).toHaveURL(/made-to-measure/)
  })
})
