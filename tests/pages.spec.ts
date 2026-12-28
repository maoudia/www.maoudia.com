import { readFileSync } from 'node:fs'
import { expect } from '@playwright/test'
import { ready, test } from './support/fixture'

// Every page of the sitemap, in both languages: a new page is tested the day it is written.
const paths = [...readFileSync('.output/public/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/[^/]+([^<]*)/g)].map(
  (one) => one[1]!,
)
test.describe('each page opens, fits the screen and shows its pictures', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })
  for (const path of paths) {
    test(`${path} opens`, async ({ page }) => {
      expect((await page.goto(path))?.status()).toBe(200)
      await ready(page)
      await expect(page.locator('html')).toHaveAttribute('lang', path.startsWith('/fr/') ? /^fr/ : /^en/)
      await expect(page.locator('h1')).toHaveCount(1)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        'too wide',
      ).toBeLessThanOrEqual(0)
      expect(
        await page.evaluate(() =>
          [...document.images]
            .filter((one) => one.complete && one.currentSrc && !one.naturalWidth)
            .map((one) => one.currentSrc),
        ),
        'broken pictures',
      ).toEqual([])
    })
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const path of ['/', '/fr/experience/', '/blog/designing-mcp-tools/']) {
    test(`${path} can be read`, async ({ page }) => {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(500)
    })
  }
})
