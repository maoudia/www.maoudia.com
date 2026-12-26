export default defineEventHandler((event) => feed(event, 'en', getRouterParam(event, 'tag')))
