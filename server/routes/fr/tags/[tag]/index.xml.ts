export default defineEventHandler((event) => feed(event, 'fr', getRouterParam(event, 'tag')))
