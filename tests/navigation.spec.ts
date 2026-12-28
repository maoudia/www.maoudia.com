import { expect } from '@playwright/test'
import { open, ready, test } from './support/fixture'
import { given, then, when } from './support/steps'

test('the menu opens the rooms, a situation gets an answer, and each agent gets its command', async ({
  page,
  isMobile,
}) => {
  await open(page, '/')
  await page.getByRole('button', { name: isMobile ? 'Explore' : 'For you', exact: true }).click()
  await page.getByRole('link', { name: 'Tech radar 2027', exact: true }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL(/\/radar\//)
  await open(page, '/')
  await expect(page.locator('#brief').getByText('Lille, France')).toBeVisible()
  await page.getByRole('button', { name: 'An old system slows us down' }).click()
  await expect(page.getByRole('heading', { name: 'Modernisation of critical code' })).toBeVisible()
  await page.getByRole('button', { name: 'Codex' }).click()
  await expect(page.getByText('codex mcp add moncef --url')).toBeVisible()
})

test('the button to the top stands on the right, and stays where a person drags it', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Back to the top' })
  const width = page.viewportSize()!.width
  const left = async () => Math.round((await button.boundingBox())!.x)
  const goDown = async () => {
    await page.evaluate(() => scrollTo(0, 3000))
    await expect(button).toBeVisible()
    await page.waitForTimeout(500)
  }
  await given('a visitor far down a page, with the button on the right', async () => {
    await open(page, '/experience/')
    await goDown()
    expect((await button.boundingBox())!.x).toBeGreaterThan(width / 2)
  })
  await when('they drag it to the left', () =>
    // A busy machine can lose the press while the button still arrives: the gesture is made again.
    expect(async () => {
      await goDown()
      const from = (await button.boundingBox())!
      await page.mouse.move(from.x + 24, from.y + 24)
      await page.mouse.down()
      await page.mouse.move(width / 3, 300, { steps: 6 })
      await page.mouse.up()
      await expect.poll(left, { timeout: 3000 }).toBe(16)
    }).toPass(),
  )
  await then('the page has not moved', async () => {
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000)
  })
  await then('it is still there on the next visit', async () => {
    await page.reload()
    await ready(page)
    await goDown()
    expect(await left()).toBe(16)
  })
  await when('they press it', () => button.click())
  await then('the page is at its top', () => expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(10))
})

test('a page already read opens without a network, and an unknown one says so', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'The other browsers cannot cut the network of a service worker here.')
  const title = await given('a page that was read, and then no network', async () => {
    await page.goto('/about/')
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready
    })
    await page.waitForFunction(() => !!navigator.serviceWorker.controller)
    await page.reload()
    await ready(page)
    await page.waitForFunction(async () => !!(await caches.match(location.href)))
    await context.setOffline(true)
    return page.locator('h1').innerText()
  })
  await when('the visitor opens it again', () => page.reload())
  await then('it is there', () => expect(page.locator('h1')).toHaveText(title))
  await when('they open a page they never read', () => page.goto('/radar/'))
  await then('it says that the network is missing', async () => {
    await expect(page.locator('h1')).not.toHaveText(title)
    await expect(page.locator('body')).toContainText(/offline|network|connection/i)
  })
})

test('a missing page has a light to search with, and ways out', async ({ page }) => {
  await open(page, '/fr/perdu/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('On a cherché partout')
  await page.getByRole('button', { name: 'Toucher Symbiose' }).press('Enter')
  await expect(page.getByText('Pas ici.', { exact: true })).toBeVisible()
  await page.locator('main').getByRole('button', { name: 'Parcours' }).click()
  await expect(page).toHaveURL(/\/fr\/experience\/$/)
})
