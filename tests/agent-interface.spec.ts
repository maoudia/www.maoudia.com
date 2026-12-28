import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { look } from './support/look'
import { given, then } from './support/steps'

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
    await page.waitForFunction(() => window.tools.length === 10)
  })
  await then('the agent explores the mind in front of the person', async () => {
    const mind = await page.evaluate(() =>
      window.tools.find((tool) => tool.name === 'explore_mind')!.execute({ need: 'Kafka and AWS' }),
    )
    expect(mind.content[0]!.text).toContain('Kafka')
    await expect(page).toHaveURL(/\/mind\/$/)
    await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
  })
  await then('the agent changes the look of the site', async () => {
    const answer = await page.evaluate(() =>
      window.tools.find((tool) => tool.name === 'set_look')!.execute({ look: '{"material":"matte","hour":22}' }),
    )
    expect(answer.content[0]!.text).toContain('"material":"matte"')
    expect(await look(page)).toEqual({ material: 'matte', dark: true })
  })
})
