import { expect } from '@playwright/test'
import { open, ready, test } from './support/fixture'
import { look } from './support/look'
import { given, then, when } from './support/steps'

test('the dials change the whole site, and it remembers', async ({ page, isMobile }) => {
  await given('the first visit, in glass and by day', async () => {
    await open(page, '/')
    if (isMobile) await page.getByRole('button', { name: 'Look of the site' }).click()
    expect(await look(page)).toEqual({ material: 'glass', dark: false })
  })
  await when('the visitor chooses soft and turns the time to the night', async () => {
    await page.getByRole('button', { name: 'Soft', exact: true }).click()
    await page.getByRole('slider', { name: 'Time' }).focus()
    for (let i = 0; i < 42; i++) await page.keyboard.press('ArrowRight')
  })
  await then('the page follows, and keeps it when it opens again', async () => {
    expect(await look(page)).toEqual({ material: 'soft', dark: true })
    await page.reload()
    expect(await look(page)).toEqual({ material: 'soft', dark: true })
    await ready(page)
  })
  await then('the other pages follow too, in both languages', async () => {
    for (const path of ['/blog/', '/fr/experience/']) {
      await page.goto(path)
      expect(await look(page), path).toEqual({ material: 'soft', dark: true })
      await ready(page)
    }
  })
})

test('each material has its variants, and only Symbiose changes everything', async ({ page, isMobile }) => {
  await open(page, '/')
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
