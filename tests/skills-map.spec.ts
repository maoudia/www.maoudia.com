import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware } from './support/look'

test('the mind lights the neurons of a need', async ({ page }) => {
  await open(page, '/mind/')
  await page.getByLabel('What do you need?').fill('Kafka events and AWS')
  await page.getByRole('button', { name: 'Light it up' }).click()
  await expect(page.locator('.answer').getByText('Kafka')).toBeVisible()
  await expect(page.locator('.answer').getByText('AWS')).toBeVisible()
})

test('the mind zooms, takes the whole window and comes back', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/mind/')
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
