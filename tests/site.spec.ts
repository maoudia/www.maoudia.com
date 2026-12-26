import AxeBuilder from '@axe-core/playwright'
import { expect, test as base, type Page } from '@playwright/test'

/** Fails on any error the page reports. */
const test = base.extend<{ quiet: void }>({
  quiet: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error' && !/giscus|Failed to load resource/i.test(message.text() + message.location().url)) errors.push(message.text()) })
    await use()
    expect(errors).toEqual([])
  }, { auto: true }],
})
/** The site refuses to draw 3D in software. The tests have nothing else. */
const allowSoftware = (page: Page) => page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: object) { return original.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false }) } as never
})
const look = (page: Page) => page.evaluate(() => ({ material: document.documentElement.dataset.material, dark: document.documentElement.classList.contains('dark') }))
/** Nuxt marks the page once it is interactive. */
const ready = (page: Page) => page.waitForFunction(() => (window as any).useNuxtApp?.()?.isHydrating === false || !!document.querySelector('#__nuxt')?.hasAttribute('data-v-app'))

const pages = ['/', '/fr/', '/blog/', '/blog/pipeline-for-agent-code/', '/fr/experience/', '/agents/', '/connect/', '/software-factory/', '/fr/hello/', '/projects/', '/uses/', '/fr/brand/', '/fr/security/', '/fr/library/', '/fr/radar/', '/mind/', '/work-with-me/']
for (const material of ['glass', 'soft', 'matte'] as const) {
  for (const hour of [10, 23]) {
    test(`accessible and no overflow: ${material} at ${hour}:00`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('look', JSON.stringify(value)), { material, hour })
      const found: string[] = []
      for (const path of pages) {
        await page.goto(path); await ready(page)
        await page.waitForTimeout(400) // The colors fade in.
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} is too wide`).toBeLessThanOrEqual(0)
        const { violations } = await new AxeBuilder({ page }).exclude('.giscus').analyze()
        found.push(...violations.map((one) => `${path} ${one.id}: ${one.nodes.slice(0, 4).map((node) => `${node.target} ${node.any[0]?.message ?? ''}`).join(' | ')}`))
      }
      expect(found).toEqual([])
    })
  }
}

test('the dials change the whole site, and it remembers', async ({ page, isMobile }) => {
  await page.goto('/'); await ready(page)
  if (isMobile) await page.getByRole('button', { name: 'Look of the site' }).click()
  expect(await look(page)).toEqual({ material: 'glass', dark: false })
  await page.getByRole('radio', { name: 'Soft' }).click()
  const time = page.getByRole('slider', { name: 'Time' })
  await time.focus()
  for (let i = 0; i < 42; i++) await page.keyboard.press('ArrowRight')
  expect(await look(page)).toEqual({ material: 'soft', dark: true })
  await page.reload()
  expect(await look(page)).toEqual({ material: 'soft', dark: true })
})

test('the journey can be played to the end', async ({ page }) => {
  test.slow()
  await allowSoftware(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/'); await ready(page)
  await page.getByRole('tab', { name: 'The road' }).click()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  const game = page.getByRole('region', { name: 'Roll through my career' })
  await game.getByRole('button', { name: '2022 – 2023' }).click()
  await expect(game.getByText('Rust developer')).toBeVisible()
  await game.getByRole('button', { name: 'Next' }).click()
  await expect(game.getByText('3 agents joined you')).toBeVisible()
  await game.getByRole('button', { name: 'Open the gate' }).click()
  await expect(game.getByText('The next stop could be yours')).toBeVisible({ timeout: 30_000 })
  await expect(game.getByRole('link', { name: 'Write to Moncef' })).toBeVisible()
})

test('the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/'); await ready(page)
  await page.getByRole('slider', { name: 'Price' }).first().focus()
  for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowLeft')
  await expect(page.getByText(/^-€[\d,]+$/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Payments' }).click()
  await page.getByRole('button', { name: 'You click twice' }).click()
  await page.getByRole('button', { name: /Signed message/ }).click()
  await expect(page.getByText('Authorised once')).toBeVisible()
  await page.getByRole('button', { name: 'Blockchain' }).click()
  await page.getByRole('button', { name: /Change 25/ }).click()
  await expect(page.locator('.ticket.refused')).toBeVisible()
  await page.getByRole('button', { name: 'Start again' }).click()
  await page.getByRole('button', { name: 'Sign and send' }).click()
  await expect(page.locator('.ticket.done')).toBeVisible()
  await page.getByRole('button', { name: 'Orders' }).click()
  await page.getByRole('button', { name: 'At the till' }).click()
  await page.getByRole('button', { name: /One less on the shelf/ }).click()
  await expect(page.getByText('11 on the shelf')).toBeVisible()
})

test('the menu opens the rooms, a situation gets an answer, and each agent gets its command', async ({ page, isMobile }) => {
  await page.goto('/'); await ready(page)
  await page.getByRole('button', { name: isMobile ? 'Explore' : 'For you', exact: true }).click()
  await page.getByRole('link', { name: 'Tech radar 2027', exact: true }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/\/radar\//)
  await page.goto('/'); await ready(page)
  await expect(page.locator('#brief').getByText('Lille, France')).toBeVisible()
  await page.getByRole('button', { name: 'An old system slows us down' }).click()
  await expect(page.getByRole('heading', { name: 'Modernisation of critical code' })).toBeVisible()
  await page.getByRole('button', { name: 'Codex' }).click()
  await expect(page.getByText('codex mcp add moncef --url')).toBeVisible()
})

test('the cycle: each step says what the person, the agents and the company get', async ({ page }) => {
  await page.goto('/'); await ready(page)
  await page.getByRole('button', { name: 'Check, Craftsmanship' }).click()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeVisible()
  await page.getByRole('button', { name: 'Before', exact: true }).click()
  await expect(page.getByText('Tests first, code reviews')).toBeVisible()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeHidden()
})

test('the radar shows the note of the icon that is picked', async ({ page }) => {
  await page.goto('/radar/'); await ready(page)
  await page.getByRole('button', { name: 'Tools', exact: true }).click()
  await page.getByRole('button', { name: 'Terraform' }).click()
  await expect(page.getByText('The infrastructure in the same review as the code.')).toBeVisible()
})

test('the mind lights the neurons of a need', async ({ page }) => {
  await page.goto('/mind/'); await ready(page)
  await page.getByLabel('What do you need?').fill('Kafka events and AWS')
  await page.getByRole('button', { name: 'Light it up' }).click()
  await expect(page.locator('.answer').getByText('Kafka')).toBeVisible()
  await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
})

test('the mind zooms, takes the whole window and comes back', async ({ page }) => {
  await page.goto('/mind/'); await ready(page)
  await page.getByRole('button', { name: 'People', exact: true }).click()
  await expect(page.locator('.answer').getByText('Mentoring', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Zoom in' }).click()
  await expect(page.locator('.tools')).toContainText('150%')
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  expect(await page.locator('.mind').boundingBox()).toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width, height: page.viewportSize()!.height })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible()
})

test('a person moves the line of Fusion', async ({ page }) => {
  await page.goto('/'); await ready(page)
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  const line = page.getByLabel('Move the line between the person and the agent'), box = (await line.boundingBox())!
  await expect(line).toHaveValue('50')
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height / 2)
  expect(Number(await line.inputValue())).toBeCloseTo(70, -0.5)
  await line.press('Home')
  await expect(page.getByText('Agents deliver alone.')).toBeVisible()
})

test('the guide finds a page, can be hidden and comes back', async ({ page }) => {
  await page.goto('/'); await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByLabel('Ask me a question').fill('logback')
  await page.keyboard.press('Enter')
  await expect(page.locator('#guide-panel').getByRole('link', { name: /Logback/ }).first()).toBeVisible()
  await page.getByRole('button', { name: 'Hide Symbiose' }).click()
  await page.reload(); await ready(page)
  await expect(page.getByRole('button', { name: 'Show Symbiose' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Talk to Symbiose' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Show Symbiose' }).click()
  await expect(page.getByRole('button', { name: 'Talk to Symbiose' })).toBeVisible()
})

test('the factory: a need becomes an app that follows the specification', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/'); await ready(page)
  await page.getByRole('tab', { name: 'The factory' }).click()
  const game = page.getByRole('region', { name: 'The factory' })
  await game.getByRole('button', { name: /Split a bill/ }).click()
  await game.getByRole('button', { name: /Round up/ }).click()
  await expect(game.getByRole('button', { name: 'Ship it' })).toBeVisible({ timeout: 30_000 })
  await expect(game.getByText('€17.00')).toBeVisible()
  await game.getByRole('button', { name: 'Ship it' }).click()
  await expect(game.getByText('It is live, and it is yours to use')).toBeVisible({ timeout: 20_000 })
  await game.getByLabel('Total').fill('100')
  await expect(game.getByText('€34.00')).toBeVisible()
})

test('the Fusion show opens, and leaves with Escape', async ({ page }) => {
  await allowSoftware(page)
  await page.goto('/'); await ready(page)
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  await page.locator('.launch').click()
  await expect(page.locator('dialog.show')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.show')).toHaveCount(0)
})

test('the desk: each object says what it is, and the software too', async ({ page }) => {
  await page.goto('/uses/'); await ready(page)
  await page.getByRole('button', { name: 'Kindle Paperwhite' }).click()
  await expect(page.getByText('E-reader')).toBeVisible()
  await page.getByRole('button', { name: 'KeePassXC' }).click()
  await expect(page.getByText('Passwords, in a local file')).toBeVisible()
})

test('the guide answers with the model of the browser, from the pages of the site', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).LanguageModel = {
      availability: async () => (window as any).loaded ? 'available' : 'downloadable',
      create: async () => { (window as any).loaded = true; return { destroy() {}, promptStreaming: (text: string) => { (window as any).asked = text; return new ReadableStream({ start(out) { out.enqueue('Yes, <b>in production</b>.'); out.close() } }) } } },
    }
  })
  await page.goto('/'); await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByRole('button', { name: 'Turn on the model' }).click()
  await page.getByLabel('Ask me a question').fill('Has Moncef worked with Kafka?')
  await page.keyboard.press('Enter')
  // What the model writes is text, never HTML.
  await expect(page.getByText('Yes, <b>in production</b>.')).toBeVisible()
  await expect(page.locator('#guide-panel').getByRole('link').first()).toBeVisible()
  expect(await page.evaluate(() => (window as any).asked)).toContain('Kafka')
  // A model that breaks is never the end of the conversation: the public facts answer.
  await page.evaluate(() => { (window as any).LanguageModel.create = async () => { throw new DOMException('no', 'UnknownError') } })
  await page.reload(); await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByLabel('Ask me a question').fill('has moncef woked with spring modulith ?')
  await page.keyboard.press('Enter')
  await expect(page.locator('#guide-panel').getByText(/a new product is built as a modulith/)).toBeVisible()
})

test('security: a longer secret is at risk, and one right less stops the trap', async ({ page }) => {
  await page.goto('/security/'); await ready(page)
  await expect(page.getByText('5 years too many')).toBeVisible()
  const keep = page.getByRole('slider', { name: 'Your data must stay secret for' }); await keep.focus(); await page.keyboard.press('Home')
  await expect(page.getByText('In time, with this date')).toBeVisible()
  await expect(page.getByText('The list can leave')).toBeVisible()
  await page.getByRole('switch', { name: 'A person approves each message that leaves' }).click()
  await expect(page.getByText('The list stays home')).toBeVisible()
})

test('four answers choose a way of working', async ({ page }) => {
  await page.goto('/software-factory/'); await ready(page)
  await page.getByRole('switch', { name: 'Does a mistake cost a lot?' }).click()
  await expect(page.getByRole('radio', { name: 'Fusion' })).toBeChecked()
  await page.getByRole('switch', { name: 'Can a test or a person check it?' }).click()
  await expect(page.getByRole('radio', { name: 'Craft' })).toBeChecked()
})

test('an agent prepares a message, and nothing is sent', async ({ page }) => {
  await page.goto('/hello/#need%3DPrices%2B%2526%2Bmargins%26who%3DShops'); await ready(page)
  await expect(page.getByLabel('What do you want to change?')).toHaveValue('Prices & margins')
  await expect(page.getByText('nothing has been sent')).toBeVisible()
  const mail = await page.getByRole('link', { name: 'Open in my email app' }).getAttribute('href')
  expect(mail).toMatch(/^mailto:mf\.aoudia@gmail\.com\?subject=Prices%20%26%20margins&body=Hello%20Moncef/)
})

test('the library: a book can be picked, and the list has every book', async ({ page }) => {
  await page.goto('/library/'); await ready(page)
  await expect(page.getByRole('link', { name: 'Rust for Rustaceans' })).toBeVisible()
  const next = page.getByRole('button', { name: 'Next book' })
  // Without a graphics card the 3D view is not shown, and the list is the library.
  if (await next.count()) { await next.click(); await expect(page.getByText('Sam Newman · Architecture')).toBeVisible() }
})

test('code moves from one version to the next', async ({ page }) => {
  await page.goto('/blog/designing-mcp-tools/'); await ready(page)
  await expect(page.getByText("'Invalid input'")).toBeVisible()
  await page.getByRole('button', { name: 'It knows what to do' }).click()
  await expect(page.getByText('Use retro_get_board to get column ids.')).toBeVisible()
  await expect(page.getByText("'Invalid input'")).toBeHidden()
})

test('a job description gets an honest answer', async ({ page }) => {
  await page.goto('/'); await ready(page)
  await page.getByLabel('Job description').fill('A Rust developer who knows gRPC and Azure')
  await page.getByRole('button', { name: 'Compare' }).click()
  await expect(page.getByRole('link', { name: 'gRPC' })).toBeVisible()
  await expect(page.getByText('Azure', { exact: true })).toBeVisible()
})

test('Mermaid blocks become diagrams', async ({ page }) => {
  await page.goto('/blog/website-for-people-and-agents/'); await ready(page)
  const diagram = page.getByRole('img', { name: 'Diagram' }).first()
  await page.locator('.diagram').first().scrollIntoViewIfNeeded()
  await expect(diagram.locator('svg')).toBeVisible({ timeout: 20_000 })
})

test('agents get Markdown, tools and old addresses', async ({ page, request }) => {
  const markdown = await request.get('/fr/about/', { headers: { accept: 'text/markdown' } })
  expect(markdown.headers()['content-type']).toContain('text/markdown')
  expect((await request.get('/author/x/', { maxRedirects: 0 })).status()).toBe(301)
  await page.addInitScript(() => { (window as any).tools = []; Object.defineProperty(document, 'modelContext', { value: { registerTool: (tool: unknown) => (window as any).tools.push(tool) } }) })
  await page.goto('/'); await ready(page)
  await page.waitForFunction(() => (window as any).tools.length === 10)
  const mind = await page.evaluate(() => (window as any).tools.find((tool: any) => tool.name === 'explore_mind').execute({ need: 'Kafka and AWS' }))
  expect(mind.content[0].text).toContain('Kafka')
  await expect(page).toHaveURL(/\/mind\/$/); await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
  const answer = await page.evaluate(() => (window as any).tools.find((tool: any) => tool.name === 'set_look').execute({ look: '{"material":"matte","hour":22}' }))
  expect(answer.content[0].text).toContain('"material":"matte"')
  expect(await look(page)).toEqual({ material: 'matte', dark: true })
})
