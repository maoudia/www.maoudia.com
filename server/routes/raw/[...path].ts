export default defineEventHandler(async (event) => {
  const path = `/${getRouterParam(event, 'path')?.replace(/\.md$/, '')}`
  const page = (await allPages(event)).find((candidate) => candidate.path === path)
  if (!page) throw createError({ statusCode: 404 })
  setHeader(event, 'content-type', 'text/markdown; charset=utf-8')
  const dates = page.date ? `\nAuthor: Moncef AOUDIA\nPublished: ${page.date}\nUpdated: ${page.updated}` : ''
  return `# ${page.title}\n\n${page.description}\n\nURL: ${page.url}${dates}\n\n${page.markdown}\n`
})
