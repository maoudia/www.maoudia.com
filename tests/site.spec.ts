import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { hints } from '../app/assistant/hints'
import { ready, test } from './fixture'

/** The site refuses to draw 3D in software. The tests have nothing else. */
const allowSoftware = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
      return original.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false })
    } as never
  })
const look = (page: Page) =>
  page.evaluate(() => ({
    material: document.documentElement.dataset.material,
    dark: document.documentElement.classList.contains('dark'),
  }))

const pages = [
  '/',
  '/fr/',
  '/no-such-page/',
  '/blog/',
  '/blog/pipeline-for-agent-code/',
  '/fr/experience/',
  '/agents/',
  '/connect/',
  '/software-factory/',
  '/fr/hello/',
  '/uses/',
  '/fr/brand/',
  '/blog/homelab/',
  '/fr/blog/ordinateurs-quantiques-et-agents/',
  '/fr/library/',
  '/fr/radar/',
  '/mind/',
  '/fr/stars/',
  '/work-with-me/',
]
for (const material of ['glass', 'soft', 'matte'] as const) {
  for (const hour of [10, 23]) {
    test(`accessible and no overflow: ${material} at ${hour}:00`, async ({ page }) => {
      test.setTimeout(120_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('look', JSON.stringify(value)), { material, hour })
      const found: string[] = []
      for (const path of pages) {
        await page.goto(path)
        await ready(page)
        await page.waitForTimeout(400) // The colors fade in.
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
          `${path} is too wide`,
        ).toBeLessThanOrEqual(0)
        const { violations } = await new AxeBuilder({ page }).exclude('.giscus').analyze()
        found.push(
          ...violations.map(
            (one) =>
              `${path} ${one.id}: ${one.nodes
                .slice(0, 4)
                .map((node) => `${node.target} ${node.any[0]?.message ?? ''}`)
                .join(' | ')}`,
          ),
        )
      }
      expect(found).toEqual([])
    })
  }
}

test('the dials change the whole site, and it remembers', async ({ page, isMobile }) => {
  await page.goto('/')
  await ready(page)
  if (isMobile) await page.getByRole('button', { name: 'Look of the site' }).click()
  expect(await look(page)).toEqual({ material: 'glass', dark: false })
  await page.getByRole('button', { name: 'Soft', exact: true }).click()
  const time = page.getByRole('slider', { name: 'Time' })
  await time.focus()
  for (let i = 0; i < 42; i++) await page.keyboard.press('ArrowRight')
  expect(await look(page)).toEqual({ material: 'soft', dark: true })
  await page.reload()
  expect(await look(page)).toEqual({ material: 'soft', dark: true })
  await ready(page)
  for (const path of ['/blog/', '/fr/experience/']) {
    await page.goto(path)
    expect(await look(page), path).toEqual({ material: 'soft', dark: true })
    await ready(page)
  }
})

test('the journey can be played to the end', async ({ page }) => {
  test.slow()
  await allowSoftware(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/')
  await ready(page)
  await page.getByRole('button', { name: /^The road/ }).click()
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  const game = page.getByRole('region', { name: 'Roll through my career' })
  await game.getByRole('button', { name: '2022 – 2023' }).click()
  await expect(game.getByText('Rust developer')).toBeVisible()
  await game.getByRole('button', { name: 'Next' }).click()
  await expect(game.getByText('3 agents joined you')).toBeVisible()
  await game.getByRole('button', { name: 'Open the gate' }).click()
  await expect(game.getByText('The next stop could be yours')).toBeVisible({ timeout: 30_000 })
  await expect(game.getByRole('link', { name: 'Write to Moncef' })).toBeVisible()
  await expect(game.getByRole('link', { name: 'Contact me' })).toHaveAttribute('href', '/hello/')
})

test('the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/')
  await ready(page)
  await page.getByRole('slider', { name: 'Price' }).first().focus()
  for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowLeft')
  await expect(page.getByText(/^-€[\d,]+$/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Payments', exact: true }).click()
  await page.getByRole('button', { name: 'You click twice' }).click()
  await page.getByRole('button', { name: /Signed message/ }).click()
  await expect(page.getByText('Paid once')).toBeVisible()
  await page.getByRole('button', { name: 'Blockchain' }).click()
  await page.getByRole('button', { name: /Change 25/ }).click()
  await expect(page.locator('.ticket.refused')).toBeVisible()
  await page.getByRole('button', { name: 'Start again' }).click()
  await page.getByRole('button', { name: 'Sign and send' }).click()
  await expect(page.locator('.ticket.done')).toBeVisible()
  await page.getByRole('button', { name: 'Orders', exact: true }).click()
  await page.getByRole('button', { name: 'At the till' }).click()
  await page.getByRole('button', { name: /One less on the shelf/ }).click()
  await expect(page.getByText('11 on the shelf')).toBeVisible()
})

test('the menu opens the rooms, a situation gets an answer, and each agent gets its command', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: isMobile ? 'Explore' : 'For you', exact: true }).click()
  await page.getByRole('link', { name: 'Tech radar 2027', exact: true }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/\/radar\//)
  await page.goto('/')
  await ready(page)
  await expect(page.locator('#brief').getByText('Lille, France')).toBeVisible()
  await page.getByRole('button', { name: 'An old system slows us down' }).click()
  await expect(page.getByRole('heading', { name: 'Modernisation of critical code' })).toBeVisible()
  await page.getByRole('button', { name: 'Codex' }).click()
  await expect(page.getByText('codex mcp add moncef --url')).toBeVisible()
})

test('the cycle: each step says what the person, the agents and the company get', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'Check, Craftsmanship' }).click()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeVisible()
  await page.getByRole('button', { name: 'Before', exact: true }).click()
  await expect(page.getByText('Tests first, code reviews')).toBeVisible()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeHidden()
})

test('the radar shows the note of the icon that is picked', async ({ page }) => {
  await page.goto('/radar/')
  await ready(page)
  await page.getByRole('button', { name: 'Tools', exact: true }).click()
  await page.getByRole('button', { name: 'Terraform' }).click()
  await expect(page.getByText('The infrastructure in the same review as the code.')).toBeVisible()
})

test('the mind lights the neurons of a need', async ({ page }) => {
  await page.goto('/mind/')
  await ready(page)
  await page.getByLabel('What do you need?').fill('Kafka events and AWS')
  await page.getByRole('button', { name: 'Light it up' }).click()
  await expect(page.locator('.answer').getByText('Kafka')).toBeVisible()
  await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
})

test('the mind zooms, takes the whole window and comes back', async ({ page }) => {
  await page.goto('/mind/')
  await ready(page)
  await page.getByRole('button', { name: 'People', exact: true }).click()
  await expect(page.locator('.answer').getByText('Mentoring', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Zoom in' }).click()
  await expect(page.locator('.tools')).toContainText('150%')
  await page.getByRole('button', { name: 'Full screen', exact: true }).click()
  expect(await page.locator('.mind').boundingBox()).toMatchObject({
    x: 0,
    y: 0,
    width: page.viewportSize()!.width,
    height: page.viewportSize()!.height,
  })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible()
})

test('the guide finds a page, can be hidden and comes back', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByLabel('Ask me a question').fill('logback')
  await page.keyboard.press('Enter')
  await expect(
    page
      .locator('#guide-panel')
      .getByRole('link', { name: /Logback/ })
      .first(),
  ).toBeVisible()
  await page.locator('#guide-panel').getByRole('button', { name: 'Go to sleep' }).click()
  await expect(page.getByRole('button', { name: 'Talk to Symbiose' })).toHaveCount(0)
  await page.reload()
  await ready(page)
  await expect(page.getByRole('button', { name: 'Talk to Symbiose' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Call Symbiose' }).first().click()
  await expect(page.getByRole('button', { name: 'Talk to Symbiose' })).toBeVisible()
})

test('the studio: a person writes the headline, and a new scene keeps it', async ({ page }) => {
  await allowSoftware(page)
  await page.goto('/brand/')
  await ready(page)
  const words = page.getByLabel('Headline')
  const back = page.getByRole('button', { name: 'Back to the words of the scene' })
  // The studio wakes up when it enters the screen.
  await expect(async () => {
    await words.fill('')
    await words.fill('Calm systems for busy teams')
    await expect(back).toBeVisible({ timeout: 500 })
    await expect(words).toHaveValue('Calm systems for busy teams', { timeout: 500 })
  }).toPass()
  await page.getByRole('button', { name: 'The door', exact: true }).click()
  await expect(words).toHaveValue('Calm systems for busy teams')
  await back.click()
  await expect(words).toHaveValue('The door is open.')
})

test('the factory: a need becomes an app that follows the specification', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/experience/')
  await ready(page)
  await page.getByRole('button', { name: /^The factory/ }).click()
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
  await page.goto('/')
  await ready(page)
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  await expect(page.locator('dialog.show')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.show')).toHaveCount(0)
})

test('the portrait has a button to the fusion from the start, and each language is in the settings', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'See the fusion' }).click()
  await expect(page.locator('dialog.show')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.show')).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Fusion' }).first()).toBeChecked()
  if (isMobile) await page.getByRole('button', { name: 'Look of the site' }).click()
  await page
    .getByRole('group', { name: 'Look of the site' })
    .filter({ visible: true })
    .first()
    .getByRole('link', { name: 'FR, Français' })
    .click()
  await expect(page).toHaveURL(/\/fr\/$/)
})

test('the Fusion show ends on the portrait, even when its 3D cannot start', async ({ page }) => {
  await page.route('**/moncef-depth.webp', (route) => route.abort())
  await page.goto('/')
  await ready(page)
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  await expect(page.locator('dialog.show .photo')).toHaveCSS('opacity', '1', { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'The best of both' })).toBeVisible({ timeout: 15_000 })
})

test('the desk: each object says what it is, and the software too', async ({ page }) => {
  await page.goto('/uses/')
  await ready(page)
  await page.getByRole('button', { name: 'Kindle Paperwhite' }).click()
  await expect(page.getByText('E-reader')).toBeVisible()
  await page.getByRole('button', { name: 'KeePassXC' }).click()
  await expect(page.getByText('Passwords, in a local file')).toBeVisible()
})

test('the guide answers with the model of the browser, from the pages of the site', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).LanguageModel = {
      availability: async () => ((window as any).loaded ? 'available' : 'downloadable'),
      create: async () => {
        ;(window as any).loaded = true
        return {
          destroy() {},
          promptStreaming: (text: string) => {
            ;(window as any).asked = text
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
  await page.goto('/')
  await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByRole('button', { name: 'Turn on the model' }).click()
  await page.getByLabel('Ask me a question').fill('Has Moncef worked with Kafka?')
  await page.keyboard.press('Enter')
  // What the model writes is text, never HTML.
  await expect(page.getByText('Yes, <b>in production</b>.')).toBeVisible()
  await expect(page.locator('#guide-panel').getByRole('link').first()).toBeVisible()
  expect(await page.evaluate(() => (window as any).asked)).toContain('Kafka')
  // A model that breaks is never the end of the conversation: the public facts answer.
  await page.evaluate(() => {
    ;(window as any).LanguageModel.create = async () => {
      throw new DOMException('no', 'UnknownError')
    }
  })
  await page.reload()
  await ready(page)
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  await page.getByLabel('Ask me a question').fill('has moncef woked with spring modulith ?')
  await page.keyboard.press('Enter')
  await expect(page.locator('#guide-panel').getByText(/one application with clear modules first/)).toBeVisible()
})

test('security: a longer secret is at risk, and one right less stops the trap', async ({ page }) => {
  await page.goto('/blog/quantum-computers-and-agents/')
  await ready(page)
  await expect(page.getByText('5 years too many')).toBeVisible()
  const keep = page.getByRole('slider', { name: 'Your data must stay secret for' })
  await keep.focus()
  await page.keyboard.press('Home')
  await expect(page.getByText('In time, with this date')).toBeVisible()
  await expect(page.getByText('The list can leave')).toBeVisible()
  await page.getByRole('switch', { name: 'A person approves each message that leaves' }).click()
  await expect(page.getByText('The list stays home')).toBeVisible()
})

test('four answers choose a way of working', async ({ page }) => {
  await page.goto('/software-factory/')
  await ready(page)
  await page.getByRole('switch', { name: 'Does a mistake cost a lot?' }).click()
  await expect(page.getByRole('radio', { name: 'Fusion' })).toBeChecked()
  await page.getByRole('switch', { name: 'Can a test or a person check it?' }).click()
  await expect(page.getByRole('radio', { name: 'Craft' })).toBeChecked()
})

test('an agent prepares a message, and nothing is sent', async ({ page }) => {
  await page.goto('/hello/#need%3DOrders%2B%2526%2Binvoices%26who%3DShops')
  await ready(page)
  await expect(page.getByLabel('What do you want to change?')).toHaveValue('Orders & invoices')
  await expect(page.getByText('nothing has been sent')).toBeVisible()
  const mail = await page.getByRole('link', { name: 'Open in my email app' }).getAttribute('href')
  expect(mail).toMatch(/^mailto:mf\.aoudia@gmail\.com\?subject=Orders%20%26%20invoices&body=Hello%20Moncef/)
})

test('the library: a book can be picked, and the list has every book', async ({ page }) => {
  test.slow() // Seventy covers, drawn without a graphics card.
  await page.goto('/library/')
  await ready(page)
  await expect(page.getByRole('link', { name: 'Rust for Rustaceans' }).last()).toBeVisible()
  const front = page.locator('.flow [aria-current]')
  await page.getByRole('button', { name: /^Kotlin \d/ }).click()
  await expect(front).toHaveAccessibleName(/^Effective Kotlin/)
  await page.keyboard.press('ArrowRight')
  await expect(front).toHaveAccessibleName(/^Kotlin for Android/)
  // The arrows belong to the covers, even when the view switch has the focus. They stop at the end.
  await page.getByRole('button', { name: 'Accordion' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(front).toHaveAccessibleName(/^Kotlin for Android/)
  await page.keyboard.press('ArrowLeft')
  await expect(front).toHaveAccessibleName(/^Effective Kotlin/)
  await page.getByRole('button', { name: /^Kotlin \d/ }).click()
  await expect(front).toHaveAccessibleName(/^Spring Boot: Up/)
  await page.getByRole('button', { name: 'Bookcase' }).click()
  const next = page.getByRole('button', { name: 'Next book' })
  // Without a graphics card the 3D view is not shown, and the list is the library.
  await expect(page.locator('.books .animate-spin')).toHaveCount(0, { timeout: 45_000 })
  if (await next.isVisible()) {
    await next.click()
    await expect(page.getByText('Sam Newman · Architecture')).toBeVisible()
  }
})

test('code moves from one version to the next', async ({ page }) => {
  await page.goto('/blog/designing-mcp-tools/')
  await ready(page)
  await expect(page.getByText("'Invalid input'")).toBeVisible()
  await page.getByRole('button', { name: 'It knows what to do' }).click()
  await expect(page.getByText('Use retro_get_board to get column ids.')).toBeVisible()
  await expect(page.getByText("'Invalid input'")).toBeHidden()
})

test('a job description gets an honest answer', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.getByLabel('Job description').fill('A Rust developer who knows gRPC and Azure')
  await page.getByRole('button', { name: 'Compare' }).click()
  await expect(page.getByRole('link', { name: 'gRPC' })).toBeVisible()
  await expect(page.getByText('Azure', { exact: true })).toBeVisible()
})

test('Mermaid blocks become diagrams', async ({ page }) => {
  await page.goto('/blog/website-for-people-and-agents/')
  await ready(page)
  const diagram = page.getByRole('img', { name: 'Diagram' }).first()
  await page.locator('.diagram').first().scrollIntoViewIfNeeded()
  await expect(diagram.locator('svg')).toBeVisible({ timeout: 20_000 })
  const frame = page.locator('.zoom-frame').first()
  await frame.getByRole('button', { name: 'Zoom in' }).click()
  await expect(frame).toContainText('150%')
  await frame.getByRole('button', { name: 'Full screen', exact: true }).click()
  expect(await frame.boundingBox()).toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width })
  await page.keyboard.press('Escape')
  await frame.getByRole('button', { name: 'Show the source' }).click()
  await expect(page.locator('.diagram pre').first()).toBeVisible()
})

test('agents get Markdown, tools and old addresses', async ({ page, request }) => {
  const markdown = await request.get('/fr/about/', { headers: { accept: 'text/markdown' } })
  expect(markdown.headers()['content-type']).toContain('text/markdown')
  expect((await request.get('/author/x/', { maxRedirects: 0 })).status()).toBe(301)
  await page.addInitScript(() => {
    ;(window as any).tools = []
    Object.defineProperty(document, 'modelContext', {
      value: { registerTool: (tool: unknown) => (window as any).tools.push(tool) },
    })
  })
  await page.goto('/')
  await ready(page)
  await page.waitForFunction(() => (window as any).tools.length === 10)
  const mind = await page.evaluate(() =>
    (window as any).tools.find((tool: any) => tool.name === 'explore_mind').execute({ need: 'Kafka and AWS' }),
  )
  expect(mind.content[0].text).toContain('Kafka')
  await expect(page).toHaveURL(/\/mind\/$/)
  await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
  const answer = await page.evaluate(() =>
    (window as any).tools
      .find((tool: any) => tool.name === 'set_look')
      .execute({ look: '{"material":"matte","hour":22}' }),
  )
  expect(answer.content[0].text).toContain('"material":"matte"')
  expect(await look(page)).toEqual({ material: 'matte', dark: true })
})

test('the stars: search, theme, subject, year, order, and back to everything', async ({ page }) => {
  await page.goto('/stars/')
  await ready(page)
  const stars = page.locator('.stars')
  const cards = stars.locator('a.project')
  const theme = stars.getByRole('button', { name: /^Data, / })
  await expect(stars.locator('.theme')).toHaveCount(16)
  await stars.getByRole('searchbox', { name: 'Search' }).fill('kafka')
  await expect(cards.first()).toContainText(/kafka/i)
  await stars.getByRole('button', { name: 'All the themes' }).click()
  await theme.click()
  await stars.getByRole('button', { name: /^Kafka and messaging/ }).click()
  await expect(cards.first()).toContainText('Kafka and messaging')
  await expect(cards.first()).toHaveAttribute('href', /^https:\/\/github\.com\//)
  await stars.getByRole('button', { name: 'Small gems' }).click()
  await expect(stars.getByText('Projects under 1,000 stars')).toBeVisible()
  await stars.getByRole('button', { name: 'All the themes' }).click()
  await expect(theme).toBeVisible()
  await stars.getByRole('button', { name: /^2019, / }).click()
  await expect(stars.getByLabel('Followed in', { exact: true })).toHaveValue('2019')
  const wide = Number.parseInt((await stars.locator('.where b').textContent())!)
  await stars.getByLabel('Stars', { exact: true }).selectOption('50000')
  await stars.getByRole('button', { name: 'Not archived' }).click()
  await expect.poll(async () => Number.parseInt((await stars.locator('.where b').textContent())!)).toBeLessThan(wide)
  await stars.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(theme).toBeVisible()
  await stars.getByRole('button', { name: 'Surprise me' }).click()
  await expect(stars.locator('.drawn')).toHaveCount(1)
})
test('each material has its variants, and only Symbiose changes everything', async ({ page, isMobile }) => {
  await page.goto('/')
  await ready(page)
  const root = page.locator('html')
  const desk = page.getByRole('group', { name: 'Look of the site' }).filter({ visible: true }).first()
  if (isMobile) await page.getByRole('button', { name: 'Look of the site' }).click()
  await desk.getByRole('button', { name: 'Matte' }).click()
  await desk.getByRole('button', { name: 'Ink' }).click()
  await expect(root).toHaveClass(/dark/)
  await expect(desk.getByRole('button', { name: 'Ink' })).toHaveAttribute('aria-pressed', 'true')
  for (let i = 0; i < 3; i++) await desk.getByRole('button', { name: 'Surprise me' }).click()
  await page.waitForTimeout(1200)
  await expect(root).toHaveAttribute('data-material', 'matte')
  await page.getByRole('button', { name: 'Talk to Symbiose' }).click()
  const guide = page.locator('#guide-panel')
  await guide.getByRole('button', { name: 'Surprise me' }).click()
  await expect(root).not.toHaveAttribute('data-material', 'matte')
  await page.waitForTimeout(1200)
  await guide.getByRole('button', { name: 'Take it back' }).click()
  await expect(root).toHaveAttribute('data-material', 'matte')
})

test('the button to the top stands on the right, and stays where a person drags it', async ({ page }) => {
  await page.goto('/experience/')
  await ready(page)
  await page.evaluate(() => scrollTo(0, 3000))
  const button = page.getByRole('button', { name: 'Back to the top' })
  const width = page.viewportSize()!.width
  await expect(button).toBeVisible()
  await page.waitForTimeout(500)
  const from = (await button.boundingBox())!
  expect(from.x).toBeGreaterThan(width / 2)
  await page.mouse.move(from.x + 24, from.y + 24)
  await page.mouse.down()
  await page.mouse.move(width / 3, 300, { steps: 6 })
  await page.mouse.up()
  await expect.poll(async () => Math.round((await button.boundingBox())!.x)).toBe(16)
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000)
  await page.reload()
  await ready(page)
  await page.evaluate(() => scrollTo(0, 3000))
  await expect(button).toBeVisible()
  await page.waitForTimeout(500)
  expect(Math.round((await button.boundingBox())!.x)).toBe(16)
  await button.click()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10)
})

test('the studio draws MAIDAF, as a vector too, and the ZIP holds every size', async ({ page }) => {
  await allowSoftware(page)
  await page.goto('/brand/')
  await ready(page)
  // A banner of the site: the words are letters in the SVG, above the picture of the scene.
  const vector = page.getByRole('button', { name: 'SVG', exact: true })
  await expect(async () => {
    await vector.click()
    await expect(vector).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass()
  const banner = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download', exact: true }).last().click()
  const svg = await readFile((await (await banner).path())!, 'utf8')
  expect(svg).toContain('>with AI.</text>')
  expect(svg).toContain('data:image/jpeg')
  expect(svg).toContain('@font-face')
  await page.getByRole('button', { name: 'MAIDAF', exact: true }).click()
  await page.getByRole('button', { name: 'Icon', exact: true }).click()
  await page.getByRole('button', { name: 'SVG', exact: true }).click()
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download', exact: true }).last().click()
  expect((await file).suggestedFilename()).toMatch(/^maidaf-blue-linkedin-400x400-en\.svg$/)
  const take = async (name: string) => {
    const [all] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name, exact: true }).click(),
    ])
    return { name: all.suggestedFilename(), bytes: (await readFile(await all.path())).toString('latin1') }
  }
  expect((await take('Icons for the networks and the web')).name).toBe('maidaf-icons-en.zip')
  const ios = await take('iPhone and iPad')
  expect(ios.name).toBe('maidaf-app-icons-ios.zip')
  expect(ios.bytes).toContain('ios/AppIcon.appiconset/Contents.json')
  expect(ios.bytes).not.toContain('android/')
  const every = await take('All the platforms')
  expect(every.name).toBe('maidaf-app-icons.zip')
  for (const one of [
    'README.txt',
    'ios/AppIcon.appiconset/icon-1024.png',
    'android/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
    'web/icon.svg',
    'web/favicon.ico',
    'windows/app.ico',
  ])
    expect(every.bytes).toContain(one)
})

test('in the studio, the buttons and the dials wear the material that is chosen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('look', JSON.stringify({ material: 'matte' })))
  await page.goto('/brand/')
  await ready(page)
  const materials = page.getByRole('group', { name: 'Material' }).last()
  const dress = () =>
    materials.evaluate((node) => {
      const key = node.querySelector('.key')!
      const dial = node.closest('[data-material]')!.querySelector('.cap')!
      return [
        getComputedStyle(node).background,
        getComputedStyle(key).background,
        getComputedStyle(dial).background,
      ].join()
    })
  const seen = new Set<string>()
  for (const [name, variant] of [
    ['Glass', 'Dusk'],
    ['Soft', 'Mint'],
    ['Matte', 'Kraft'],
  ] as const) {
    const chip = page.getByRole('button', { name: variant, exact: true }).last()
    await expect(async () => {
      await materials.getByRole('button', { name }).click({ timeout: 2000 })
      await chip.click({ timeout: 2000 })
      await expect(chip).toHaveAttribute('aria-pressed', 'true', { timeout: 1000 })
    }).toPass()
    await expect(materials.locator('.key')).toHaveCount(1)
    await expect(materials.locator('.key')).toHaveText(name)
    seen.add(await dress())
  }
  expect(seen.size).toBe(3)
  expect((await look(page)).material).toBe('matte')
})

test('a page already read opens without a network, and an unknown one says so', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'The other browsers cannot cut the network of a service worker here.')
  await page.goto('/about/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.reload()
  await ready(page)
  await page.waitForFunction(async () => !!(await caches.match(location.href)))
  await context.setOffline(true)
  const title = await page.locator('h1').innerText()
  await page.reload()
  await expect(page.locator('h1')).toHaveText(title)
  await page.goto('/radar/')
  await expect(page.locator('h1')).not.toHaveText(title)
  await expect(page.locator('body')).toContainText(/offline|network|connection/i)
})

test('a missing page has a light to search with, and ways out', async ({ page }) => {
  await page.goto('/fr/perdu/')
  await ready(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('On a cherché partout')
  await page.getByRole('button', { name: 'Toucher Symbiose' }).press('Enter')
  await expect(page.getByText('Pas ici.', { exact: true })).toBeVisible()
  await page.locator('main').getByRole('button', { name: 'Parcours' }).click()
  await expect(page).toHaveURL(/\/fr\/experience\/$/)
})

test('the page of the services leads to a message that is already started', async ({ page }) => {
  await page.goto('/work-with-me/')
  await ready(page)
  const card = page.locator('details').filter({ hasText: 'MCP servers' })
  const write = card.getByRole('link', { name: 'Write about this' })
  await expect(write).toBeHidden()
  await card.locator('summary').click()
  await write.click()
  await expect(page).toHaveURL(/\/hello\//)
  await expect(page.getByLabel('What do you want to change?')).toHaveValue('MCP servers')
})

test('a sign of the brand is downloaded with the chosen background, width and file', async ({ page }) => {
  await page.goto('/brand/')
  await ready(page)
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'The two rings' }) })
  const take = async () => {
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      card.getByRole('button', { name: /^Download/ }).click(),
    ])
    return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
  }
  await card.getByRole('button', { name: 'Ink' }).click()
  await card.getByLabel('Width').selectOption('256')
  const svg = await take()
  expect(svg.name).toBe('rings-256.svg')
  expect(svg.bytes.toString()).toContain('fill="#020618"')
  await card.getByLabel('File').selectOption('png')
  const png = await take()
  expect(png.name).toBe('rings-256.png')
  expect(png.bytes.readUInt32BE(16)).toBe(256)
  await expect(card.getByLabel('File')).toContainText('JPG')
  await card.getByRole('button', { name: 'None' }).click()
  await expect(card.getByLabel('File')).not.toContainText('JPG')
})

test('Symbiose is downloaded larger than its picture on the page', async ({ page }) => {
  await page.goto('/brand/')
  await ready(page)
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'At rest' }) })
  await card.getByRole('button', { name: 'Ink' }).click()
  await card.getByLabel('Width').selectOption('2048')
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    card.getByRole('button', { name: /^Download/ }).click(),
  ])
  expect(file.suggestedFilename()).toBe('calm-2048.png')
  expect((await readFile(await file.path())).readUInt32BE(16)).toBe(2048)
})

test('a scene takes the whole window and shows its keys', async ({ page, isMobile }) => {
  await allowSoftware(page)
  await page.goto('/uses/')
  await ready(page)
  const desk = page.locator('.pane').filter({ has: page.getByRole('img', { name: 'The desk, in 3D' }) })
  await desk.getByRole('button', { name: 'Full screen' }).click()
  await expect
    .poll(() =>
      desk.evaluate((one) => [
        one.clientWidth === document.documentElement.clientWidth,
        one.clientHeight === innerHeight,
      ]),
    )
    .toEqual([true, true])
  if (!isMobile) await expect(desk.getByRole('list', { name: 'Keys' })).toContainText('Esc')
  await page.keyboard.press('ArrowUp')
  await expect(desk.getByRole('button', { name: 'Stand' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(desk.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible()
})

test('each picture of the site explains itself: under the mouse, with the keyboard, and under a long press', async ({
  page,
  isMobile,
}) => {
  await page.goto('/')
  await ready(page)
  const hint = page.locator('.hint')
  const header = page.locator('header')
  // It loads when the page is quiet.
  await expect(hint).toBeAttached({ timeout: 15_000 })
  if (isMobile) {
    const button = header.getByLabel('Look of the site')
    const box = (await button.boundingBox())!
    const touch = { pointerType: 'touch', clientX: box.x + 5, clientY: box.y + 5, bubbles: true }
    await button.dispatchEvent('pointerdown', touch)
    await expect(hint).toHaveText(/^Change the look/)
    // The long press does not press the button.
    await button.dispatchEvent('pointerup', touch)
    await button.dispatchEvent('click')
    await expect(page.getByRole('slider', { name: 'Time' })).toBeHidden()
    return
  }
  for (const [name, text] of [
    ['Look of the site', /^Change the look/],
    ['Search', /^Search the articles/],
    ['FR, Français', /^Lire cette page/],
  ] as const) {
    await header.getByLabel(name).hover()
    await expect(hint).toHaveText(text)
  }
  await header.getByRole('button', { name: 'Agent' }).hover()
  await expect(hint).toHaveText('What an AI agent reads on this page')
  await header.getByRole('link', { name: 'Moncef AOUDIA' }).hover()
  await expect(hint).toHaveText('Back to the home page')
  await page.keyboard.press('Escape')
  await expect(hint).toBeHidden()
  await header.getByRole('link', { name: 'Blog', exact: true }).focus()
  await expect(hint).toHaveText(/^Articles on/)
})

test('each control of the menus and of the footer has its explanation', async ({ page }) => {
  for (const path of ['/', '/fr/']) {
    await page.goto(path)
    await ready(page)
    const lang = path === '/' ? 'en' : 'fr'
    const keys = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          'header a, header button, .bar a, .bar button, footer li a, footer li button',
        ),
      ].map(
        (one) => one.dataset.hint ?? one.getAttribute('href')?.replace(/^\/(fr\/)?/, '/') ?? one.textContent!.trim(),
      ),
    )
    const known = hints[lang]
    expect(keys.filter((key) => !known[key] && !key.includes(' ') && !/^(For|Pour)/.test(key))).toEqual([])
  }
})

test('no icon is alone: each one has a name, or words beside it', async ({ page }) => {
  test.setTimeout(120_000)
  const alone: string[] = []
  for (const path of pages) {
    await page.goto(path)
    await ready(page)
    alone.push(
      ...(await page.evaluate(
        (path) =>
          [
            ...document.querySelectorAll('header .iconify, main .iconify, footer .iconify, main img, footer img'),
          ].flatMap((icon) => {
            if (
              !(icon as HTMLElement).checkVisibility() ||
              icon.getAttribute('alt') ||
              icon.closest('[aria-label], [title], [data-hint], [role="img"], figure, table, pre')
            )
              return []
            let near: Element | null = icon
            for (let i = 0; near && i < 4; i++, near = near.parentElement) if (near.textContent!.trim()) return []
            if (icon.closest('a, button')?.textContent!.trim()) return []
            return [`${path} ${icon.outerHTML.slice(0, 160)}`]
          }),
        path,
      )),
    )
  }
  expect(alone).toEqual([])
})

test('the card of the radar leaves with its button, a touch outside or Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'on a wide screen the card has its own column')
  await page.goto('/radar/')
  await ready(page)
  const card = page.locator('.detail')
  const one = page.getByRole('button', { name: 'PostgreSQL' })
  for (const leave of [
    () => card.getByRole('button', { name: 'Close' }).click(),
    () => page.locator('h1').tap(),
    () => page.keyboard.press('Escape'),
  ]) {
    await one.tap()
    await expect(card).toBeVisible()
    await leave()
    await expect(card).toBeHidden()
  }
})

test('a very small phone cuts nothing', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'one size is enough')
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => localStorage.setItem('guide', 'asleep'))
  const cut: string[] = []
  for (const path of pages) {
    await page.goto(path)
    await ready(page)
    await page.waitForTimeout(300)
    cut.push(
      ...(await page.evaluate(
        (path) =>
          [
            ...document.querySelectorAll(
              'header a, header button, main h1, main h2, main h3, main p, main button, main a, footer a',
            ),
          ].flatMap((one) => {
            const box = one.getBoundingClientRect()
            if (
              !(one as HTMLElement).checkVisibility() ||
              box.width < 3 ||
              (box.left >= -1 && box.right <= innerWidth + 1)
            )
              return []
            // What scrolls sideways, or is only a picture, may go past the edge.
            for (let up = one.parentElement; up; up = up.parentElement)
              if (
                up.matches('[aria-hidden="true"], .flow') ||
                (/auto|scroll/.test(getComputedStyle(up).overflowX) &&
                  up.scrollWidth > up.clientWidth &&
                  up !== document.documentElement &&
                  up !== document.body)
              )
                return []
            return [
              `${path} ${one.tagName} ${Math.round(box.left)}-${Math.round(box.right)} ${one.textContent!.trim().slice(0, 50)} ${one.className.toString().slice(0, 60)}`,
            ]
          }),
        path,
      )),
    )
  }
  expect(cut).toEqual([])
})
