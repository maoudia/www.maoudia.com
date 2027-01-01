import AxeBuilder from '@axe-core/playwright'
import { expect } from '@playwright/test'
import { hints } from '../app/assistant/hints'
import { open, test } from './support/fixture'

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
  '/fr/recommendations/',
  '/mind/',
  '/made-to-measure/#need=Kafka+payment+career',
  '/fr/blog/reconstruire-un-site-avec-l-ia/',
  '/fr/stars/',
  '/work-with-me/',
]

for (const material of ['glass', 'soft', 'matte'] as const) {
  for (const hour of [10, 23]) {
    test(`accessible and no overflow: ${material} at ${hour}:00`, async ({ page }) => {
      test.setTimeout(240_000)
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('look', JSON.stringify(value)), { material, hour })
      const found: string[] = []
      for (const path of pages) {
        await open(page, path)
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

test('each picture of the site explains itself: under the mouse, with the keyboard, and under a long press', async ({
  page,
  isMobile,
}) => {
  await open(page, '/')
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
    await open(page, path)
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
    await open(page, path)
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

test('a very small phone cuts nothing', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'one size is enough')
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 640 })
  await page.addInitScript(() => localStorage.setItem('guide', 'asleep'))
  const cut: string[] = []
  for (const path of pages) {
    await open(page, path)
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
