export default defineEventHandler(async (event) => ({
  contact,
  roles: await allRoles(event),
  pages: (await allPages(event)).map(({ title, url, lang, description, date, markdown }) => ({
    title,
    url,
    lang,
    description,
    date,
    text: markdown,
  })),
}))
