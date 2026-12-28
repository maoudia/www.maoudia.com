import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware } from './support/look'
import { given, then, when } from './support/steps'

test('the journey can be played to the end', async ({ page }) => {
  test.slow()
  const game = page.getByRole('region', { name: 'Roll through my career' })
  await given('a visitor on the road', async () => {
    await allowSoftware(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await open(page, '/experience/')
    await page.getByRole('button', { name: /^The road/ }).click()
    await page.getByRole('button', { name: 'Play', exact: true }).click()
  })
  await when('they jump to a stop', () => game.getByRole('button', { name: '2022 – 2023' }).click())
  await then('its role is told', () => expect(game.getByText('Rust developer')).toBeVisible())
  await when('they go on', () => game.getByRole('button', { name: 'Next' }).click())
  await then('agents join them', () => expect(game.getByText('3 agents joined you')).toBeVisible())
  await when('they open the gate', () => game.getByRole('button', { name: 'Open the gate' }).click())
  await then('the road ends on a way to write', async () => {
    await expect(game.getByText('The next stop could be yours')).toBeVisible({ timeout: 30_000 })
    await expect(game.getByRole('link', { name: 'Write to Moncef' })).toBeVisible()
    await expect(game.getByRole('link', { name: 'Contact me' })).toHaveAttribute('href', '/hello/')
  })
})

test('the systems: a price shows its profit, a payment is taken once, a false transaction is refused, an order changes owner', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/experience/')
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

test('the factory: a need becomes an app that follows the specification', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/experience/')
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

test('the printed career is a CV: who to write to, and no screen furniture', async ({ page }) => {
  await given('the career', () => open(page, '/experience/'))
  await when('it is printed', () => page.emulateMedia({ media: 'print' }))
  await then('it starts with the name and the ways to write', async () => {
    await expect(page.locator('.cv-head')).toContainText('Moncef AOUDIA')
    await expect(page.locator('.cv-head address a')).toHaveCount(4)
  })
  await then('the tags, the other pages buttons and the table of contents are gone', async () => {
    await expect(page.locator('.role .brings').first()).toBeHidden()
    await expect(page.locator('header[data-slot="root"]')).toBeHidden()
    await expect(page.getByRole('navigation', { name: 'On this page' })).toBeHidden()
  })
})
