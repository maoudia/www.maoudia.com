import type { Page } from '@playwright/test'

/** The site refuses to draw 3D in software. The tests have nothing else. */
export const allowSoftware = (page: Page) =>
  page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext as (...args: unknown[]) => unknown
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, options?: object) {
      return original.call(this, kind, { ...options, failIfMajorPerformanceCaveat: false })
    } as never
  })

/** The material of the page, and whether it is night. */
export const look = (page: Page) =>
  page.evaluate(() => ({
    material: document.documentElement.dataset.material,
    dark: document.documentElement.classList.contains('dark'),
  }))
