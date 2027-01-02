import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { given, then, when } from './support/steps'

test('an agent prepares a message, and nothing is sent', async ({ page }) => {
  await open(page, '/hello/#need%3DOrders%2B%2526%2Binvoices%26who%3DShops')
  await expect(page.getByLabel('What do you want to change?')).toHaveValue('Orders & invoices')
  await expect(page.getByText('nothing has been sent')).toBeVisible()
  const mail = await page.getByRole('link', { name: 'Open in my email app' }).getAttribute('href')
  expect(mail).toMatch(/^mailto:mf\.aoudia@gmail\.com\?subject=Orders%20%26%20invoices&body=Hello%20Moncef/)
})

test('the page of the services leads to a message that is already started', async ({ page }) => {
  const card = page.locator('details').filter({ hasText: 'MCP servers' })
  const write = card.getByRole('link', { name: 'Write about this' })
  await given('the page of the services, with each service closed', async () => {
    await open(page, '/work-with-me/')
    await expect(write).toBeHidden()
  })
  await when('a visitor opens a service and writes about it', async () => {
    await card.locator('summary').click()
    await write.click()
  })
  await then('the message has its subject', async () => {
    await expect(page).toHaveURL(/\/hello\//)
    await expect(page.getByLabel('What do you want to change?')).toHaveValue('MCP servers')
  })
})

test('a job description gets an honest answer', async ({ page }) => {
  await open(page, '/')
  // The form starts to work when it comes near the window, and WebKit does not scroll to a field that is filled.
  await page.getByLabel('Job description').scrollIntoViewIfNeeded()
  await page.getByLabel('Job description').fill('A Rust developer who knows gRPC and Azure')
  await page.getByRole('button', { name: 'Compare' }).click()
  await expect(page.getByRole('link', { name: 'gRPC' })).toBeVisible()
  await expect(page.getByText('Azure', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Make a page for this job' }).click()
  await expect(page).toHaveURL(/made-to-measure/)
  await expect(page.getByText('Not on this site: Azure.')).toBeVisible()
})
