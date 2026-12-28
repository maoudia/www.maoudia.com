import { expect, test as base, type Page } from '@playwright/test'

declare global {
  interface Window {
    useNuxtApp?: () => { isHydrating?: boolean } | undefined
  }
}

/** Fails on any error the page reports. */
export const test = base.extend<{ quiet: undefined }>({
  quiet: [
    async ({ page, browserName }, use) => {
      const errors: string[] = []
      // Firefox and WebKit report the files they stop loading when a test leaves the page. A file that is really missing fails in Chrome.
      const stopped = (text: string) =>
        browserName !== 'chromium' &&
        /Importing a module script failed|ServiceWorker intercepted the request|NUXT_E7002|wasm|falling back to ArrayBuffer|^JSHandle@object$/.test(
          text,
        )
      const report = (text: string) => {
        if (!stopped(text)) errors.push(text)
      }
      page.on('pageerror', (error) => report(error.message))
      page.on('console', (message) => {
        if (
          message.type() === 'error' &&
          !/giscus|Failed to load resource/i.test(message.text() + message.location().url)
        )
          report(message.text())
      })
      await use(undefined)
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

/** Nuxt marks the page once it is interactive. */
export const ready = (page: Page) =>
  page.waitForFunction(
    () =>
      window.useNuxtApp?.()?.isHydrating === false || !!document.querySelector('#__nuxt')?.hasAttribute('data-v-app'),
  )

/** Goes to a page and waits until it answers to a click. */
export const open = async (page: Page, path: string) => {
  await page.goto(path)
  await ready(page)
}
