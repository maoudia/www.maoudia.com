import { readFile } from 'node:fs/promises'
import { expect, type Locator, type Page } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware, look } from './support/look'

// The studio draws in 3D: without a graphics card, on the CI, a minute is not enough.
test.describe.configure({ timeout: 180_000 })

/** Presses a button and reads the file that comes. */
const download = async (page: Page, button: Locator) => {
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()])
  return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
}

/** A ZIP has the names of its files in clear. */
const namesIn = (zip: { bytes: Buffer }) => zip.bytes.toString('latin1')

test('the studio: a person writes the headline, and a new scene keeps it', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/brand/')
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

test('the studio draws MAIDAF, as a vector too, and the ZIP holds every size', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/brand/')
  // A banner of the site: the words are letters in the SVG, above the picture of the scene.
  const vector = page.getByRole('button', { name: 'SVG', exact: true })
  await expect(async () => {
    await vector.click()
    await expect(vector).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass()
  const save = page.getByRole('button', { name: 'Download', exact: true }).last()
  const svg = (await download(page, save)).bytes.toString()
  expect(svg).toContain('>with AI.</text>')
  expect(svg).toContain('data:image/jpeg')
  expect(svg).toContain('@font-face')
  await page.getByRole('button', { name: 'MAIDAF', exact: true }).click()
  await page.getByRole('button', { name: 'Icon', exact: true }).click()
  await page.getByRole('button', { name: 'SVG', exact: true }).click()
  expect((await download(page, save)).name).toMatch(/^maidaf-blue-linkedin-400x400-en\.svg$/)
  const zipOf = (name: string) => download(page, page.getByRole('button', { name, exact: true }))
  expect((await zipOf('Icons for the networks and the web')).name).toBe('maidaf-icons-en.zip')
  const ios = await zipOf('iPhone and iPad')
  expect(ios.name).toBe('maidaf-app-icons-ios.zip')
  expect(namesIn(ios)).toContain('ios/AppIcon.appiconset/Contents.json')
  expect(namesIn(ios)).not.toContain('android/')
  const every = await zipOf('All the platforms')
  expect(every.name).toBe('maidaf-app-icons.zip')
  for (const one of [
    'README.txt',
    'ios/AppIcon.appiconset/icon-1024.png',
    'android/res/mipmap-xxxhdpi/ic_launcher_foreground.png',
    'web/icon.svg',
    'web/favicon.ico',
    'windows/app.ico',
  ])
    expect(namesIn(every)).toContain(one)
})

test('in the studio, the buttons and the dials wear the material that is chosen', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('look', JSON.stringify({ material: 'matte' })))
  await open(page, '/brand/')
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

test('a sign of the brand is downloaded with the chosen background, width and file', async ({ page }) => {
  await open(page, '/brand/')
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'The two rings' }) })
  const take = () => download(page, card.getByRole('button', { name: /^Download/ }))
  await card.getByRole('button', { name: 'Ink', exact: true }).click()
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
  await open(page, '/brand/')
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'At rest' }) })
  await card.getByRole('button', { name: 'Ink', exact: true }).click()
  await card.getByLabel('Width').selectOption('2048')
  const file = await download(page, card.getByRole('button', { name: /^Download/ }))
  expect(file.name).toBe('calm-2048.png')
  expect(file.bytes.readUInt32BE(16)).toBe(2048)
})
