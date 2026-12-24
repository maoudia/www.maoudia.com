export default defineEventHandler(async (event) => ({
  contact,
  pages: (await allPages(event)).map(({ title, url, lang, description, date, markdown }) => ({ title, url, lang, description, date, text: markdown })),
}))
