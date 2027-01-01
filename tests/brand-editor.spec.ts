import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { expect, type Locator, type Page } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware } from './support/look'

// The studio draws in 3D: without a graphics card, on the CI, a minute is not enough.
test.describe.configure({ timeout: 180_000 })

const PHOTO = 'public/images/moncef.webp'
/** MAIDAF is drawn without the engine in 3D: the editor is the same, and faster to test. */
async function openEditor(page: Page, brand = 'MAIDAF') {
  await allowSoftware(page)
  await open(page, '/brand/')
  const pick = page.getByRole('group', { name: 'Brand', exact: true }).getByRole('button', { name: brand, exact: true })
  const layers = page.getByRole('heading', { name: 'Layers' })
  await expect(async () => {
    await pick.click({ timeout: 2000 })
    await expect(pick).toHaveAttribute('aria-pressed', 'true', { timeout: 500 })
  }).toPass()
  await layers.waitFor()
  return {
    board: page.getByRole('group', { name: 'Picture to edit' }),
    layer: (name: string) => page.getByRole('button', { name, exact: true }),
    dial: (name: string) => page.getByRole('slider', { name, exact: true }),
    button: (name: string) => page.locator('.studio').getByRole('button', { name, exact: true }),
    addPhoto: () => page.locator('input[type=file]').setInputFiles(PHOTO),
    frame: page.locator('.sel'),
  }
}
const middle = async (one: Locator) => {
  const { x, y, width, height } = (await one.boundingBox())!
  return { x: x + width / 2, y: y + height / 2, width }
}
async function pull(page: Page, from: Locator, [dx, dy]: [number, number]) {
  const { x, y } = await middle(from)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + dx, y + dy, { steps: 6 })
  await page.mouse.up()
}
const save = async (page: Page) => {
  const button = page.getByRole('button', { name: 'Download', exact: true }).last()
  const [file] = await Promise.all([page.waitForEvent('download'), button.click()])
  return readFile(await file.path())
}

test('the editor: a photo is added, moved, resized and turned by hand, then undone', async ({ page }) => {
  const { board, frame, dial, button, addPhoto, layer } = await openEditor(page)
  const sent: string[] = []
  page.on('request', (request) => {
    if (request.method() !== 'GET') sent.push(request.url())
  })
  await addPhoto()
  await expect(layer('Photo').first()).toBeVisible()
  await expect(frame).toBeVisible()
  await board.scrollIntoViewIfNeeded()
  const start = await middle(frame)
  await pull(page, frame, [-50, 0])
  await expect.poll(async () => (await middle(frame)).x).toBeLessThan(start.x - 30)
  await pull(page, page.locator('[data-grip=size]').nth(2), [-8, -8])
  await expect.poll(async () => Number(await dial('Size').inputValue())).toBeLessThan(Math.log2(0.6) - 0.05)
  await pull(page, page.locator('[data-grip=turn]'), [40, 20])
  await expect.poll(async () => Number(await dial('Rotation').inputValue())).toBeGreaterThan(10)
  await expect(button('Redo')).toBeDisabled()
  while (await button('Undo').isEnabled()) await button('Undo').click()
  await expect(frame).toHaveCount(0)
  await button('Redo').click()
  await expect(page.getByRole('listitem').getByRole('button', { name: 'Photo', exact: true })).toBeVisible()
  // The photo stays in the browser.
  expect(sent).toEqual([])
})

test('the editor works with the keyboard alone', async ({ page }) => {
  const { board, dial, layer } = await openEditor(page)
  await layer('The drawing').click()
  await board.focus()
  for (const key of ['ArrowRight', '+', '+', ']', ']']) await page.keyboard.press(key)
  await expect(dial('Rotation')).toHaveAttribute('aria-valuetext', '10°')
  await expect(dial('Size')).toHaveAttribute('aria-valuetext', '112 %')
  await page.keyboard.press('ControlOrMeta+z')
  await expect(page.getByRole('button', { name: 'Redo', exact: true })).toBeEnabled()
  await layer('The drawing').click()
  await board.focus()
  await page.keyboard.press('Delete')
  await page.getByRole('button', { name: 'Show: The drawing' }).click()
  await expect(page.getByRole('button', { name: 'Hide: The drawing' })).toBeVisible()
})

test('a theme and its background dress the drawing, and the SVG keeps what was added', async ({ page }) => {
  const { button, addPhoto } = await openEditor(page)
  await button('Plum').click()
  await button('Waves').click()
  await button('Text').click()
  await page.getByLabel('Text', { exact: true }).last().fill('Bonjour <b>')
  await addPhoto()
  await button('Fill the background').click()
  const { violations } = await new AxeBuilder({ page }).include('.studio').withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([])
  await button('SVG').click()
  const svg = (await save(page)).toString()
  expect(svg).toContain('fill="#25102f"')
  expect(svg).toContain('>Bonjour &#60;b&#62;</tspan>')
  expect(svg).toMatch(/<image [^>]*href="data:image\/(png|jpeg);base64/)
  // The photo is behind the words.
  expect(svg.indexOf('<image')).toBeLessThan(svg.indexOf('Bonjour'))
  await button('PNG').click()
  expect((await save(page)).readUInt32BE(16)).toBe(1584)
  // To choose a colour is to leave the theme.
  await button('Blue').click()
  await expect(button('Plum')).toHaveAttribute('aria-pressed', 'false')
})

test('a file that is not a picture is refused with a clear message', async ({ page }) => {
  await openEditor(page)
  const field = page.locator('input[type=file]')
  await field.setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') })
  await expect(page.getByRole('alert')).toContainText('cannot be read as a picture')
  await field.setInputFiles(PHOTO)
  await expect(page.getByRole('alert')).toHaveCount(0)
  await expect(page.locator('.sel')).toBeVisible()
})

test('every sign of the page wears a theme and opens in the editor', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/brand/')
  const card = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'The logo', exact: true }) })
  await card.getByRole('button', { name: 'Theme: Midnight' }).click()
  await card.getByLabel('Pattern').selectOption('waves')
  const take = card.getByRole('button', { name: /^Download/ })
  const [file] = await Promise.all([page.waitForEvent('download'), take.click()])
  expect((await readFile(await file.path())).toString()).toContain('fill="#0a0f22"')
  for (const name of ['The two rings', 'At rest', 'The logo'])
    await expect(page.getByRole('button', { name: `Edit: ${name}`, exact: true })).toBeAttached()
  await card.getByRole('button', { name: 'Edit: The logo' }).click()
  const studio = page.locator('.studio')
  const sign = studio.getByRole('button', { name: 'Sign', exact: true }).last()
  await expect(sign).toHaveAttribute('aria-pressed', 'true', { timeout: 30_000 })
  await expect(studio.getByRole('button', { name: 'Waves', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await studio.getByRole('button', { name: 'The subject', exact: true }).click()
  await page.getByRole('group', { name: 'Picture to edit' }).focus()
  await page.keyboard.press(']')
  await expect(page.getByRole('slider', { name: 'Rotation', exact: true })).toHaveAttribute('aria-valuetext', '5°')
  await studio.getByRole('button', { name: 'SVG', exact: true }).click()
  const svg = (await save(page)).toString()
  // The logo is still a vector, turned, on its theme.
  expect(svg).toContain('rotate(5)')
  expect(svg).toContain('viewBox="0 0 253.8 64"')
  expect(svg).not.toContain('<image')
  await page.setViewportSize({ width: 320, height: 700 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await studio.getByRole('button', { name: 'No background' }).click()
  await expect(studio.getByRole('button', { name: 'JPG', exact: true })).toHaveCount(0)
})

test('the background fills the icon, and the portrait is cut in the editor', async ({ page }) => {
  await allowSoftware(page)
  await open(page, '/brand/')
  const card = page.getByRole('listitem').filter({ hasText: 'The portrait on orange and blue.' })
  const picture = card.getByRole('img', { name: 'The icon' })
  await expect(picture).toHaveAttribute('src', /icon-512/)
  await card.getByRole('button', { name: 'Theme: Sage' }).click()
  await expect(picture).toHaveAttribute('src', /moncef-bust/)
  await card.getByRole('button', { name: 'Around it' }).click()
  await expect(picture).toHaveAttribute('src', /icon-512/)
  await card.getByRole('button', { name: 'In the icon' }).click()
  const take = card.getByRole('button', { name: /^Download/ })
  const [file] = await Promise.all([page.waitForEvent('download'), take.click()])
  expect((await readFile(await file.path())).readUInt32BE(16)).toBe(1024)
  await card.getByRole('button', { name: 'Edit: The icon' }).click()
  const studio = page.locator('.studio')
  const pressed = (name: string) =>
    expect(studio.getByRole('button', { name, exact: true }).first()).toHaveAttribute('aria-pressed', 'true')
  for (const name of ['Icon', 'Portrait', 'Sage']) await pressed(name)
  await expect(page.getByRole('button', { name: 'Download', exact: true }).last()).toBeEnabled({ timeout: 90_000 })
  await studio.getByRole('button', { name: 'The subject', exact: true }).click()
  await studio.getByRole('button', { name: 'Crop', exact: true }).click()
  const edge = page.locator('[data-grip=crop]').last()
  await edge.scrollIntoViewIfNeeded()
  const before = await middle(page.locator('.sel'))
  await pull(page, edge, [40, 0])
  const dial = page.getByRole('slider', { name: 'Left cut' })
  await expect.poll(async () => Number(await dial.inputValue())).toBeGreaterThan(0.05)
  // The right edge stays where it was.
  const after = await middle(page.locator('.sel'))
  expect(after.width).toBeLessThan(before.width - 20)
  expect(Math.abs(after.x + after.width / 2 - before.x - before.width / 2)).toBeLessThan(3)
  await studio.getByRole('button', { name: 'Whole', exact: true }).click()
  await expect(dial).toHaveValue('0')
})

test('the scene in 3D turns too, and its banner stays an SVG with real words', async ({ page }) => {
  const { dial, layer, board, button } = await openEditor(page, 'Moncef AOUDIA')
  // The engine is ready when the file can be taken.
  await expect(page.getByRole('button', { name: 'Download', exact: true }).last()).toBeEnabled({ timeout: 90_000 })
  await layer('The drawing').click()
  await board.focus()
  await page.keyboard.press(']')
  await expect(dial('Rotation')).toHaveAttribute('aria-valuetext', '5°')
  await layer('Your words').click()
  await board.focus()
  await page.keyboard.press('ArrowUp')
  await button('SVG').click()
  const svg = (await save(page)).toString()
  expect(svg).toContain('<g transform="translate(')
  expect(svg).toContain('>with AI.</text>')
})
