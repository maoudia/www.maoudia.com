import { expect } from '@playwright/test'
import { open, test } from './support/fixture'

test('code moves from one version to the next', async ({ page }) => {
  await open(page, '/blog/designing-mcp-tools/')
  await expect(page.getByText("'Invalid input'")).toBeVisible()
  await page.getByRole('button', { name: 'It knows what to do' }).click()
  await expect(page.getByText('Use retro_get_board to get column ids.')).toBeVisible()
  await expect(page.getByText("'Invalid input'")).toBeHidden()
})

test('Mermaid blocks become diagrams', async ({ page }) => {
  await open(page, '/blog/website-for-people-and-agents/')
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

test('the contents of an article do not follow a reader on a phone', async ({ page, isMobile }) => {
  await open(page, '/blog/rebuilding-a-site-with-ai/')
  const contents = page.getByRole('navigation', { name: 'On this page' })
  await expect(contents).toBeVisible()
  if (isMobile) {
    const wide = (await contents.boundingBox())!.width
    await contents.getByRole('button').click()
    await expect(contents.getByRole('link').first()).toBeVisible()
    expect((await contents.boundingBox())!.width).toBe(wide)
  }
  await page.locator('h2').nth(1).scrollIntoViewIfNeeded()
  await page.evaluate(() => scrollBy(0, innerHeight))
  if (isMobile) await expect(contents).not.toBeInViewport()
  else await expect(contents).toBeInViewport()
})

test('security: a longer secret is at risk, and one right less stops the trap', async ({ page }) => {
  await open(page, '/blog/quantum-computers-and-agents/')
  await expect(page.getByText('5 years too many')).toBeVisible()
  const keep = page.getByRole('slider', { name: 'Your data must stay secret for' })
  await keep.focus()
  await page.keyboard.press('Home')
  await expect(page.getByText('In time, with this date')).toBeVisible()
  await expect(page.getByText('The list can leave')).toBeVisible()
  await page.getByRole('switch', { name: 'A person approves each message that leaves' }).click()
  await expect(page.getByText('The list stays home')).toBeVisible()
})

test('the feed gives each article its banner, and the banner of the site without one', async ({ request }) => {
  for (const feed of ['/index.xml', '/fr/index.xml']) {
    const xml = await (await request.get(feed)).text()
    const items = xml.split('<item>').slice(1)
    expect(items.length).toBeGreaterThan(0)
    for (const item of items) {
      const image = item.match(/<enclosure url="https:\/\/www\.maoudia\.com(\/og\/[^"]+\.png)" length="(\d+)"/)!
      expect(item).toContain(`<media:content url="https://www.maoudia.com${image[1]}"`)
      expect(item).toContain('<content:encoded><![CDATA[<p><img src=')
      const file = await request.get(image[1]!)
      expect((await file.body()).length, image[1]).toBe(Number(image[2]))
    }
  }
})
