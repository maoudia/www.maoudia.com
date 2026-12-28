// Films the two videos of the brand page, in both languages, from the site itself: node scripts/film.mjs [fusion|road] [en|fr]
// It needs `npm run build`, `npm run preview` and ffmpeg. The page runs on a clock of its own, one image at a time: no image is lost, whatever the machine.
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const SITE = process.env.SITE ?? 'http://localhost:8788'
const FPS = 60
const [what, language] = process.argv.slice(2)

/** Runs in the page. `__film()` stops the real clock, `__step(ms)` moves the page by one image. */
function clock() {
  const real = {
    now: performance.now.bind(performance),
    raf: window.requestAnimationFrame.bind(window),
    cancel: window.cancelAnimationFrame.bind(window),
    set: window.setTimeout.bind(window),
    clear: window.clearTimeout.bind(window),
  }
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    return get.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false, preserveDrawingBuffer: true })
  }
  let now
  let id = 1e9
  let frames = new Map()
  let timers = new Map()
  performance.now = () => now ?? real.now()
  window.requestAnimationFrame = (run) => {
    if (now === undefined) return real.raf((time) => (now === undefined ? run(time) : frames.set(++id, run)))
    frames.set(++id, run)
    return id
  }
  window.cancelAnimationFrame = (one) => {
    if (!frames.delete(one)) real.cancel(one)
  }
  window.setTimeout = (run, wait = 0, ...rest) => {
    if (now === undefined || typeof run !== 'function') return real.set(run, wait, ...rest)
    timers.set(++id, { at: now + wait, run: () => run(...rest) })
    return id
  }
  window.clearTimeout = (one) => {
    if (!timers.delete(one)) real.clear(one)
  }
  window.__film = () => {
    now = real.now()
  }
  window.__step = async (ms) => {
    now += ms
    for (const [key, one] of [...timers]) if (one.at <= now && timers.delete(key)) one.run()
    const list = frames
    frames = new Map()
    for (const run of list.values()) run(now)
    await Promise.resolve()
    for (const one of document.getAnimations()) {
      if (one.playState === 'finished' || one.timeline !== document.timeline) continue
      one.pause()
      const end = one.effect.getComputedTiming().endTime
      const next = (one.currentTime ?? 0) + ms
      if (next >= end) one.finish()
      else one.currentTime = next
    }
  }
}

/** ffmpeg turns the images it receives into the film. `done` ends the file, or says what went wrong. */
function encoder(file) {
  const input = ['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-']
  const output = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '30', '-preset', 'slow', '-movflags', '+faststart']
  const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...input, ...output, `public/videos/${file}.mp4`], {
    stdio: ['pipe', 'inherit', 'inherit'],
  })
  const closed = new Promise((good, bad) => {
    ffmpeg.on('error', bad)
    ffmpeg.on('close', (code) => (code ? bad(new Error(`ffmpeg: ${code}`)) : good()))
  })
  return {
    async add(image) {
      if (!ffmpeg.stdin.write(image)) await new Promise((go) => ffmpeg.stdin.once('drain', go))
    },
    done() {
      ffmpeg.stdin.end()
      return closed
    },
  }
}

async function savePoster(page, file, image) {
  const webp = await page.evaluate(
    async (data) => {
      const image = new Image()
      image.src = data
      await image.decode()
      const canvas = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 })
      canvas.getContext('2d').drawImage(image, 0, 0, 1280, 720)
      return canvas.toDataURL('image/webp', 0.82)
    },
    `data:image/jpeg;base64,${image.toString('base64')}`,
  )
  writeFileSync(`public/videos/${file}.webp`, Buffer.from(webp.split(',')[1], 'base64'))
}

/** The page is quiet for a moment, then `act` starts the show. `posterAt` is the second of the poster. */
async function film(page, { file, seconds, posterAt, act }) {
  await page.evaluate(() => window.__film())
  const video = encoder(file)
  let poster
  for (let i = 0; i < seconds * FPS; i++) {
    if (i === FPS * 0.7) await act()
    await page.evaluate((ms) => window.__step(ms), 1000 / FPS)
    const image = await page.screenshot({ type: 'jpeg', quality: 95 })
    if (i === posterAt * FPS) poster = image
    await video.add(image)
  }
  await video.done()
  await savePoster(page, file, poster)
  console.log(file)
}

async function filmFusion(page, start, lang) {
  await page.goto(`${start}/`)
  await page.waitForTimeout(3500)
  // The scene loads in real time: the film goes on once it is there.
  const act = async () => {
    await page.evaluate(() => document.querySelector('.launch').click())
    await page.locator('dialog.show canvas').waitFor()
    await page.waitForTimeout(1500)
  }
  await film(page, { file: `fusion-${lang}`, seconds: 11, posterAt: 10, act })
}

async function filmRoad(page, start, lang) {
  await page.goto(`${start}/experience/`)
  await page.locator('.way').nth(1).click()
  await page.locator('.game .intro button').last().waitFor()
  await page.waitForTimeout(1000)
  await page.locator('.game .tools button').click()
  await page.locator('.game .intro button').first().click()
  await page.locator('.game .rail button').last().click()
  await page.locator('.game .hud button.mt-4').waitFor({ timeout: 90_000 })
  await page.waitForTimeout(2500)
  await page.mouse.move(640, 700)
  await page.addStyleTag({ content: '.game .tools { visibility: hidden; }' })
  const act = () => page.evaluate(() => document.querySelector('.game .hud button.mt-4').click())
  await film(page, { file: `road-${lang}`, seconds: 15, posterAt: 13, act })
}

const films = { fusion: filmFusion, road: filmRoad }
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const lang of ['en', 'fr'].filter((one) => !language || one === language))
  for (const name of Object.keys(films).filter((one) => !what || one === what)) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1.5,
      serviceWorkers: 'block',
    })
    await context.addInitScript(clock)
    await context.addInitScript(() => localStorage.setItem('guide', 'off'))
    await films[name](await context.newPage(), `${SITE}${lang === 'fr' ? '/fr' : ''}`, lang)
    await context.close()
  }
await browser.close()
