import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware } from './support/look'

test('the cycle: each step says what the person, the agents and the company get', async ({ page }) => {
  await open(page, '/blog/what-ai-changes-in-making-software/')
  await page.getByRole('button', { name: 'Check, Craftsmanship' }).click()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeVisible()
  await page.getByRole('button', { name: 'Before', exact: true }).click()
  await expect(page.getByText('Tests first, code reviews')).toBeVisible()
  await expect(page.getByText('One agent writes and another one reviews.')).toBeHidden()
})

test('teams people know: the people stay, the agents find their place', async ({ page }) => {
  await open(page, '/blog/no-silver-bullet-for-teams/')
  const scrum = page.getByRole('listitem').filter({ hasText: 'Scrum team' })
  await page.getByRole('radio', { name: 'Craft' }).check({ force: true })
  await expect(scrum.getByRole('img', { name: '6 people, 0 agents' })).toBeVisible()
  await page.getByRole('radio', { name: 'Boosted' }).check({ force: true })
  await expect(scrum.getByRole('img', { name: '6 people, 6 agents' })).toBeVisible()
  await expect(scrum.getByText('Each developer has an assistant.')).toBeVisible()
})

test('four answers choose a way of working', async ({ page }) => {
  await open(page, '/software-factory/')
  await page.getByRole('switch', { name: 'Does a mistake cost a lot?' }).click()
  await expect(page.getByRole('radio', { name: 'Fusion' })).toBeChecked()
  await page.getByRole('switch', { name: 'Can a test or a person check it?' }).click()
  await expect(page.getByRole('radio', { name: 'Craft' })).toBeChecked()
})

test('the Fusion show opens, and leaves with Escape', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/')
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  await expect(page.locator('dialog.show')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog.show')).toHaveCount(0)
})

test('the portrait has a button to the fusion from the start, and each language is in the settings', async ({
  page,
  isMobile,
}) => {
  await open(page, '/')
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
  await open(page, '/')
  await page.getByRole('radio', { name: 'Fusion' }).first().check({ force: true })
  await expect(page.locator('dialog.show .photo')).toHaveCSS('opacity', '1', { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: 'The best of both' })).toBeVisible({ timeout: 45_000 })
})

test('on a phone the 3D of the portrait waits for a first touch', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a touch screen only')
  const scene: string[] = []
  page.on('request', (request) => request.url().includes('/moncef-depth') && scene.push(request.url()))
  await open(page, '/')
  await page.waitForTimeout(2000)
  expect(scene, 'before any gesture').toHaveLength(0)
  await page.locator('.portrait .who').tap()
  await expect.poll(() => scene.length).toBeGreaterThan(0)
})
