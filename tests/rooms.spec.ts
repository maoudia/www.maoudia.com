import { expect } from '@playwright/test'
import { open, test } from './support/fixture'
import { allowSoftware } from './support/look'
import { given, then, when } from './support/steps'

test('the radar shows the note of the icon that is picked', async ({ page }) => {
  await open(page, '/radar/')
  await page.getByRole('button', { name: 'Tools', exact: true }).click()
  await page.getByRole('button', { name: 'Terraform' }).click()
  await expect(page.getByText('The infrastructure in the same review as the code.')).toBeVisible()
})

test('the card of the radar leaves with its button, a touch outside or Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'on a wide screen the card has its own column')
  await open(page, '/radar/')
  const card = page.locator('.detail')
  const one = page.getByRole('button', { name: 'PostgreSQL' })
  for (const leave of [
    () => card.getByRole('button', { name: 'Close' }).click(),
    () => page.locator('h1').tap(),
    () => page.keyboard.press('Escape'),
  ]) {
    await one.tap()
    await expect(card).toBeVisible()
    await leave()
    await expect(card).toBeHidden()
  }
})

test('the stars: search, theme, subject, year, order, and back to everything', async ({ page }) => {
  const stars = page.locator('.stars')
  const cards = stars.locator('a.project')
  const theme = stars.getByRole('button', { name: /^Data, / })
  const allThemes = stars.getByRole('button', { name: 'All the themes' })
  const found = async () => Number.parseInt((await stars.locator('.where b').textContent())!)
  await given('the sixteen themes', async () => {
    await open(page, '/stars/')
    await expect(stars.locator('.theme')).toHaveCount(16)
  })
  await then('a search finds a project', async () => {
    await stars.getByRole('searchbox', { name: 'Search' }).fill('kafka')
    await expect(cards.first()).toContainText(/kafka/i)
    await allThemes.click()
  })
  await then('a theme, then a subject, lead to projects on GitHub', async () => {
    await theme.click()
    await stars.getByRole('button', { name: /^Kafka and messaging/ }).click()
    await expect(cards.first()).toContainText('Kafka and messaging')
    await expect(cards.first()).toHaveAttribute('href', /^https:\/\/github\.com\//)
  })
  await then('the small gems say what they are', async () => {
    await stars.getByRole('button', { name: 'Small gems' }).click()
    await expect(stars.getByText('Projects under 1,000 stars')).toBeVisible()
    await allThemes.click()
    await expect(theme).toBeVisible()
  })
  await then('a year fills its filter, and more filters leave fewer projects', async () => {
    await stars.getByRole('button', { name: /^2019, / }).click()
    await expect(stars.getByLabel('Followed in', { exact: true })).toHaveValue('2019')
    const wide = await found()
    await stars.getByLabel('Stars', { exact: true }).selectOption('50000')
    await stars.getByRole('button', { name: 'Not archived' }).click()
    await expect.poll(found).toBeLessThan(wide)
  })
  await then('one button goes back to everything', async () => {
    await stars.getByRole('button', { name: 'Clear', exact: true }).click()
    await expect(theme).toBeVisible()
  })
  await then('a surprise draws one project', async () => {
    await stars.getByRole('button', { name: 'Surprise me' }).click()
    await expect(stars.locator('.drawn')).toHaveCount(1)
  })
})

test('the library: a book can be picked, and the list has every book', async ({ page }) => {
  test.slow() // Seventy covers, drawn without a graphics card.
  await open(page, '/library/')
  await expect(page.getByRole('link', { name: 'Rust for Rustaceans' }).last()).toBeVisible()
  const front = page.locator('.flow [aria-current]')
  await page.getByRole('button', { name: /^Kotlin \d/ }).click()
  await expect(front).toHaveAccessibleName(/^Effective Kotlin/)
  await page.keyboard.press('ArrowRight')
  await expect(front).toHaveAccessibleName(/^Kotlin for Android/)
  // The arrows belong to the covers, even when the view switch has the focus. They stop at the end.
  await page.getByRole('button', { name: 'Accordion' }).click()
  await page.keyboard.press('ArrowRight')
  await expect(front).toHaveAccessibleName(/^Kotlin for Android/)
  await page.keyboard.press('ArrowLeft')
  await expect(front).toHaveAccessibleName(/^Effective Kotlin/)
  await page.getByRole('button', { name: /^Kotlin \d/ }).click()
  await expect(front).toHaveAccessibleName(/^Spring Boot: Up/)
  await page.getByRole('button', { name: 'Bookcase' }).click()
  const next = page.getByRole('button', { name: 'Next book' })
  // Without a graphics card the 3D view is not shown, and the list is the library.
  await expect(page.locator('.books .animate-spin')).toHaveCount(0, { timeout: 45_000 })
  if (await next.isVisible()) {
    await next.click()
    await expect(page.getByText('Sam Newman · Architecture')).toBeVisible()
  }
})

test('the desk: each object says what it is, and the software too', async ({ page }) => {
  await open(page, '/uses/')
  await page.getByRole('button', { name: 'Kindle Paperwhite' }).click()
  await expect(page.getByText('E-reader')).toBeVisible()
  await page.getByRole('button', { name: 'KeePassXC' }).click()
  await expect(page.getByText('Passwords, in a local file')).toBeVisible()
})

test('a scene takes the whole window and shows its keys', async ({ page, isMobile }) => {
  test.slow() // A scene as large as the window, drawn without a graphics card.
  await allowSoftware(page)
  await open(page, '/uses/')
  const desk = page.locator('.pane').filter({ has: page.getByRole('img', { name: 'The desk, in 3D' }) })
  await desk.getByRole('button', { name: 'Full screen' }).click()
  await expect
    .poll(
      () =>
        desk.evaluate((one) => [
          one.clientWidth === document.documentElement.clientWidth,
          one.clientHeight === innerHeight,
        ]),
      { timeout: 45_000 },
    )
    .toEqual([true, true])
  if (!isMobile) await expect(desk.getByRole('list', { name: 'Keys' })).toContainText('Esc')
  await page.keyboard.press('ArrowUp')
  await expect(desk.getByRole('button', { name: 'Stand' })).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(desk.getByRole('button', { name: 'Full screen', exact: true })).toBeVisible()
})

test('the recommendations: each quote with its author and its language', async ({ page }) => {
  await given('the recommendations in French', () => open(page, '/fr/recommendations/'))
  await then('every quote has a name, and says its language', async () => {
    await expect(page.locator('figure')).toHaveCount(4)
    await expect(page.locator('figure figcaption').first()).toContainText('Soufiane Berrachdi')
    await expect(page.locator('blockquote[lang="en"]')).toHaveCount(2)
  })
})

test('the stars: a filter has its own address', async ({ page }) => {
  const stars = page.locator('.stars')
  await given('a shared address', () => open(page, '/stars/?theme=agents&stars=50000&order=new'))
  await then('it opens on what it asks for', async () => {
    await expect(stars.getByRole('heading', { name: 'Agents and MCP' })).toBeVisible()
    await expect(stars.getByLabel('Stars', { exact: true })).toHaveValue('50000')
    await expect(stars.getByRole('button', { name: 'Latest' })).toHaveAttribute('aria-pressed', 'true')
  })
  await when('the visitor picks a subject', () => stars.getByRole('button', { name: /^MCP servers/ }).click())
  await then('the address follows', () => expect(page).toHaveURL(/subject=agent-mcp/))
  await when('they go back to everything', () => stars.getByRole('button', { name: 'All the themes' }).click())
  await then('the address is clean', () => expect(page).toHaveURL(/\/stars\/$/))
})
