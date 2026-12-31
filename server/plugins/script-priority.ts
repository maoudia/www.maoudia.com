// The page is readable before its scripts: they are fetched after the style and the photo, on a slow phone too.
export default defineNitroPlugin((app) => {
  app.hooks.hook('render:html', (html) => {
    html.head = html.head.map((part) =>
      part
        .replaceAll('<link rel="modulepreload"', '<link rel="modulepreload" fetchpriority="low"')
        .replaceAll('<script type="module"', '<script type="module" fetchpriority="low"'),
    )
  })
})
